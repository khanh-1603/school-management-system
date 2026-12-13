import { useCallback, useEffect, useMemo, useState } from 'react';
import { SCORE_TYPES } from '../../../constants/academicConstants';
import { upsertGrade } from '../../../services/gradeService';
import { formatSavedTimestamp, makeCellKey, validateSingleCell } from './gradebookHelpers';

export function useGradebookActions({
    students,
    initialValues,
    setInitialValues,
    activeClassId,
    activeSubjectId,
    selectedSchoolYear,
    selectedTerm,
    onUnauthorized,
    onForbidden,
}) {
    const [draftValues, setDraftValues] = useState({});
    const [cellErrors, setCellErrors] = useState({});
    const [savedCellKeys, setSavedCellKeys] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [saveBanner, setSaveBanner] = useState(null);
    const [saveErrorMessage, setSaveErrorMessage] = useState('');

    useEffect(() => {
        setDraftValues({ ...initialValues });
        setCellErrors({});
        setSavedCellKeys({});
        setSaveBanner(null);
        setSaveErrorMessage('');
    }, [initialValues]);

    const dirtySummary = useMemo(() => {
        let validDirtyCount = 0;
        let invalidCount = 0;

        for (const key of Object.keys(draftValues)) {
            const draft = draftValues[key] ?? '';
            const init = initialValues[key] ?? '';
            if (draft === init && !cellErrors[key]) continue;

            const check = validateSingleCell(draft, init);
            if (!check.valid) invalidCount += 1;
            else if (check.isDirty) validDirtyCount += 1;
        }

        return {
            validDirtyCount,
            invalidCount,
            hasUnsavedChanges: validDirtyCount > 0 || invalidCount > 0,
        };
    }, [draftValues, initialValues, cellErrors]);

    const handleCellChange = useCallback(
        (studentId, scoreType, nextRawValue) => {
            const key = makeCellKey(studentId, scoreType);
            const init = initialValues[key] ?? '';

            setDraftValues((prev) => ({ ...prev, [key]: nextRawValue }));
            setSavedCellKeys((prev) => {
                if (!prev[key]) return prev;
                const copy = { ...prev };
                delete copy[key];
                return copy;
            });

            setCellErrors((prev) => {
                if (!prev[key]) return prev;
                const check = validateSingleCell(nextRawValue, init);
                const copy = { ...prev };
                if (check.valid) delete copy[key];
                else copy[key] = check.error;
                return copy;
            });
        },
        [initialValues]
    );

    const handleCellBlur = useCallback(
        (studentId, scoreType) => {
            const key = makeCellKey(studentId, scoreType);
            const init = initialValues[key] ?? '';
            const raw = draftValues[key] ?? '';
            const normalized = raw.trim().replace(',', '.');

            if (normalized !== raw) {
                setDraftValues((prev) => ({ ...prev, [key]: normalized }));
            }

            const check = validateSingleCell(normalized, init);
            setCellErrors((prev) => {
                const copy = { ...prev };
                if (check.valid) delete copy[key];
                else copy[key] = check.error;
                return copy;
            });
        },
        [draftValues, initialValues]
    );

    const resetChanges = useCallback(() => {
        setDraftValues({ ...initialValues });
        setCellErrors({});
        setSaveBanner(null);
        setSaveErrorMessage('');
    }, [initialValues]);

    const saveGrades = useCallback(async () => {
        if (isSaving || !activeClassId || !activeSubjectId || !selectedSchoolYear) return;

        const validDirtyItems = [];
        const nextErrors = {};

        for (const student of students) {
            const studentId = String(student.id);
            for (const scoreType of SCORE_TYPES) {
                const key = makeCellKey(studentId, scoreType);
                const draft = draftValues[key] ?? '';
                const init = initialValues[key] ?? '';
                if (draft === init) continue;

                const check = validateSingleCell(draft, init);
                if (!check.valid) nextErrors[key] = check.error;
                else if (check.isDirty) {
                    validDirtyItems.push({ key, studentId, scoreType, score: check.numericValue });
                }
            }
        }

        setCellErrors(nextErrors);
        const invalidCount = Object.keys(nextErrors).length;

        if (validDirtyItems.length === 0) {
            if (invalidCount > 0) {
                setSaveBanner({ kind: 'partial', savedCount: 0, invalidCount });
            }
            return;
        }

        setIsSaving(true);
        setSaveBanner(null);
        setSaveErrorMessage('');

        const updatedInitial = { ...initialValues };
        const updatedDraft = { ...draftValues };
        const nextSavedKeys = { ...savedCellKeys };
        const failedErrors = { ...nextErrors };
        let savedCount = 0;
        let lastHttpStatus = 0;

        for (const item of validDirtyItems) {
            try {
                const res = await upsertGrade({
                    classId: activeClassId,
                    subjectId: activeSubjectId,
                    studentId: item.studentId,
                    scoreType: item.scoreType,
                    term: selectedTerm,
                    schoolYear: selectedSchoolYear,
                    score: item.score,
                });

                const persisted =
                    res?.grade?.score !== undefined && res?.grade?.score !== null
                        ? String(res.grade.score)
                        : String(item.score);

                updatedInitial[item.key] = persisted;
                updatedDraft[item.key] = persisted;
                nextSavedKeys[item.key] = true;
                delete failedErrors[item.key];
                savedCount += 1;
            } catch (err) {
                const status = err?.status;
                const code = err?.code;
                if (status === 401 || code === 'UNAUTHENTICATED') {
                    setIsSaving(false);
                    onUnauthorized?.();
                    return;
                }
                if (status === 403 || code === 'FORBIDDEN') {
                    setIsSaving(false);
                    onForbidden?.();
                    return;
                }
                if (status === 400 || code === 'VALIDATION_ERROR') {
                    failedErrors[item.key] = err?.message || 'Giá trị không hợp lệ';
                } else {
                    lastHttpStatus = status || -1;
                    failedErrors[item.key] =
                        status === 404 || status === 405 ? 'API chưa hỗ trợ' : 'Chưa lưu được';
                }
            }
        }

        setInitialValues(updatedInitial);
        setDraftValues(updatedDraft);
        setSavedCellKeys(nextSavedKeys);
        setCellErrors(failedErrors);
        setIsSaving(false);

        const remainingInvalid = Object.keys(failedErrors).length;
        if (lastHttpStatus === 404 || lastHttpStatus === 405) {
            setSaveErrorMessage(
                `Máy chủ chưa hỗ trợ API lưu điểm (HTTP ${lastHttpStatus}). Các ô đã nhập được giữ nguyên.`
            );
        } else if (lastHttpStatus >= 500) {
            setSaveErrorMessage(
                `Máy chủ gặp lỗi khi lưu điểm (HTTP ${lastHttpStatus}). Vui lòng thử lại sau.`
            );
        } else if (lastHttpStatus === -1) {
            setSaveErrorMessage(
                'Mất kết nối mạng khi lưu điểm. Các ô chưa lưu được giữ nguyên để bạn thử lại.'
            );
        }

        if (remainingInvalid > 0) {
            setSaveBanner({ kind: 'partial', savedCount, invalidCount: remainingInvalid });
        } else if (savedCount > 0) {
            setSaveBanner({
                kind: 'saved',
                savedCount,
                savedAt: formatSavedTimestamp(new Date()),
            });
        }
    }, [
        isSaving,
        activeClassId,
        activeSubjectId,
        selectedSchoolYear,
        selectedTerm,
        students,
        draftValues,
        initialValues,
        savedCellKeys,
        setInitialValues,
        onUnauthorized,
        onForbidden,
    ]);

    return {
        draftValues,
        cellErrors,
        savedCellKeys,
        validDirtyCount: dirtySummary.validDirtyCount,
        invalidCount: dirtySummary.invalidCount,
        hasUnsavedChanges: dirtySummary.hasUnsavedChanges,
        isSaving,
        saveBanner,
        saveErrorMessage,
        handleCellChange,
        handleCellBlur,
        resetChanges,
        saveGrades,
    };
}