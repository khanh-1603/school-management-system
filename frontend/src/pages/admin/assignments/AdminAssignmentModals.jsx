import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Info, UserCheck, UserMinus, X } from 'lucide-react';
import SearchableSelect from '../../../components/SearchableSelect';
import UnsavedChangesModal from '../../../components/UnsavedChangesModal';

const SECONDARY_BTN =
    'h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-blue-100 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50';

export default function AdminAssignmentModals({
    activeModal,
    selectedAssignment,
    teachers,
    classes,
    subjects,
    defaultTeacherId,
    defaultClassId,
    isSubmitting,
    onClose,
    onCreate,
    onConfirmRemove,
}) {
    const [teacherId, setTeacherId] = useState('');
    const [classId, setClassId] = useState('');
    const [subjectId, setSubjectId] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [conflictError, setConflictError] = useState('');
    const [formError, setFormError] = useState('');
    const [discardOpen, setDiscardOpen] = useState(false);

    const isCreate = activeModal === 'create';
    const isRemove = activeModal === 'remove' && Boolean(selectedAssignment);

    // Reset trạng thái mỗi khi mở modal
    useEffect(() => {
        setFieldErrors({});
        setConflictError('');
        setFormError('');
        setDiscardOpen(false);
        if (activeModal === 'create') {
            setTeacherId(defaultTeacherId ? String(defaultTeacherId) : '');
            setClassId(defaultClassId ? String(defaultClassId) : '');
            setSubjectId('');
        }
    }, [activeModal, defaultTeacherId, defaultClassId]);

    const teacherOptions = useMemo(
        () =>
            (teachers || [])
                .filter((t) => t?.isActive !== false)
                .map((t) => ({
                    value: String(t.id),
                    label: t.fullName,
                    sublabel: t.email || '',
                })),
        [teachers]
    );

    const classOptions = useMemo(
        () =>
            (classes || []).map((cls) => ({
                value: String(cls.id),
                label: cls.name,
                sublabel: cls.classCode ?? cls.code ?? '',
            })),
        [classes]
    );

    const subjectOptions = useMemo(
        () =>
            (subjects || []).map((sub) => ({
                value: String(sub.id),
                label: sub.name,
                sublabel: sub.code || '',
            })),
        [subjects]
    );

    const isDirty = useMemo(() => {
        if (!isCreate) return false;
        return Boolean(
            (teacherId && teacherId !== String(defaultTeacherId || '')) ||
            (classId && classId !== String(defaultClassId || '')) ||
            subjectId
        );
    }, [isCreate, teacherId, classId, subjectId, defaultTeacherId, defaultClassId]);

    const handleDismiss = () => {
        if (isSubmitting) return;
        if (isCreate && isDirty) setDiscardOpen(true);
        else onClose();
    };

    useEffect(() => {
        if (!activeModal) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !discardOpen) {
                handleDismiss();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    if (!activeModal) return null;

    const clearConflictOnSelectionChange = () => {
        if (conflictError) setConflictError('');
        if (formError) setFormError('');
    };

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {
            teacherId: !teacherId ? 'Vui lòng chọn giáo viên.' : '',
            classId: !classId ? 'Vui lòng chọn lớp học.' : '',
            subjectId: !subjectId ? 'Vui lòng chọn môn học.' : '',
        };
        setFieldErrors(nextErrors);
        setConflictError('');
        setFormError('');

        if (nextErrors.teacherId || nextErrors.classId || nextErrors.subjectId) return;

        onCreate(
            { teacherId, classId, subjectId },
            { setConflictError, setFormError }
        );
    };

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="assignment-modal-title"
                onClick={(e) => {
                    if (e.target === e.currentTarget) handleDismiss();
                }}
            >
                {isCreate && (
                    <div className="bg-surface border border-border-strong rounded-lg sm:rounded-md w-full max-w-lg p-6 shadow-xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
                        {/* Header A-06-CREATE */}
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-soft-blue text-on-soft-blue border border-border-strong flex items-center justify-center shrink-0">
                                    <UserCheck className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <h2
                                        id="assignment-modal-title"
                                        className="font-headline text-headline-md text-text-primary"
                                    >
                                        Tạo phân công giảng dạy
                                    </h2>
                                    <p className="font-body text-body-md text-text-secondary">
                                        Gán giáo viên phụ trách lớp và môn học
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleDismiss}
                                aria-label="Đóng"
                                className="w-10 h-10 rounded flex items-center justify-center text-text-primary hover:bg-soft-blue cursor-pointer shrink-0 disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {formError && !conflictError && (
                            <div
                                role="alert"
                                className="px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft font-body text-body-md"
                            >
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateSubmit} noValidate className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Giáo viên *</span>
                                <SearchableSelect
                                    options={teacherOptions}
                                    value={teacherId}
                                    placeholder="-- Chọn giáo viên --"
                                    hasError={Boolean(fieldErrors.teacherId)}
                                    ariaInvalid={fieldErrors.teacherId ? 'true' : undefined}
                                    onChange={(nextVal) => {
                                        setTeacherId(nextVal);
                                        setFieldErrors((p) => ({ ...p, teacherId: '' }));
                                        clearConflictOnSelectionChange();
                                    }}
                                />
                                {fieldErrors.teacherId && (
                                    <span className="font-label text-label-sm text-red-600">
                                        {fieldErrors.teacherId}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Lớp *</span>
                                <SearchableSelect
                                    options={classOptions}
                                    value={classId}
                                    placeholder="-- Chọn lớp học --"
                                    hasError={Boolean(fieldErrors.classId)}
                                    ariaInvalid={fieldErrors.classId ? 'true' : undefined}
                                    onChange={(nextVal) => {
                                        setClassId(nextVal);
                                        setFieldErrors((p) => ({ ...p, classId: '' }));
                                        clearConflictOnSelectionChange();
                                    }}
                                />
                                {fieldErrors.classId && (
                                    <span className="font-label text-label-sm text-red-600">
                                        {fieldErrors.classId}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Môn học *</span>
                                <SearchableSelect
                                    options={subjectOptions}
                                    value={subjectId}
                                    placeholder="-- Chọn môn học --"
                                    hasError={Boolean(fieldErrors.subjectId)}
                                    ariaInvalid={fieldErrors.subjectId ? 'true' : undefined}
                                    onChange={(nextVal) => {
                                        setSubjectId(nextVal);
                                        setFieldErrors((p) => ({ ...p, subjectId: '' }));
                                        clearConflictOnSelectionChange();
                                    }}
                                />
                                {fieldErrors.subjectId && (
                                    <span className="font-label text-label-sm text-red-600">
                                        {fieldErrors.subjectId}
                                    </span>
                                )}
                            </div>

                            {/* Callout lỗi trùng 409 hoặc hướng dẫn mặc định */}
                            {conflictError ? (
                                <div
                                    role="alert"
                                    className="flex items-start gap-3 px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft"
                                >
                                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                                    <span className="font-body text-body-strong">{conflictError}</span>
                                </div>
                            ) : (
                                <div
                                    role="alert"
                                    className="flex items-start gap-3 px-4 py-3 rounded bg-info-soft border border-info/30 text-on-info-soft"
                                >
                                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                                    <span className="font-body text-body-md">
                                        Mỗi tổ hợp Giáo viên – Lớp – Môn học chỉ được phân công một lần. Giáo viên được
                                        phân công có quyền nhập điểm và điểm danh cho lớp môn này.
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={handleDismiss}
                                    className={SECONDARY_BTN}
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || Boolean(conflictError)}
                                    className="h-control-height px-5 rounded bg-primary-blue text-white hover:bg-blue-700 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Đang lưu...' : 'Lưu phân công'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {isRemove && (
                    <div className="bg-surface border border-border-strong rounded-lg sm:rounded-md w-full max-w-lg p-6 shadow-xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
                        {/* Header A-06-REMOVE */}
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-danger-soft text-on-danger-soft border border-danger/30 flex items-center justify-center shrink-0">
                                    <UserMinus className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <h2
                                        id="assignment-modal-title"
                                        className="font-headline text-headline-md text-text-primary"
                                    >
                                        Gỡ phân công giảng dạy?
                                    </h2>
                                    <p className="font-body text-body-md text-text-secondary">
                                        Thu hồi quyền phụ trách lớp môn của giáo viên
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleDismiss}
                                aria-label="Đóng"
                                className="w-10 h-10 rounded flex items-center justify-center text-text-primary hover:bg-soft-blue cursor-pointer shrink-0 disabled:opacity-50"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {formError && (
                            <div
                                role="alert"
                                className="px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft font-body text-body-md"
                            >
                                {formError}
                            </div>
                        )}

                        {/* Hộp tóm tắt 3 cột */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-background border border-border rounded p-3.5">
                            <div className="flex flex-col gap-0.5">
                                <span className="font-label text-label-sm text-text-secondary">Giáo viên</span>
                                <span className="font-body text-body-strong text-text-primary">
                                    {selectedAssignment.teacherName}
                                </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="font-label text-label-sm text-text-secondary">Lớp</span>
                                <span className="font-body text-body-md text-text-primary">
                                    {selectedAssignment.className}
                                </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="font-label text-label-sm text-text-secondary">Môn học</span>
                                <span className="font-body text-body-md text-text-primary">
                                    {selectedAssignment.subjectName}
                                </span>
                            </div>
                        </div>

                        {/* Cảnh báo tác động */}
                        <div
                            role="alert"
                            className="flex items-start gap-3 px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft"
                        >
                            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                            <span className="font-body text-body-md">
                                Sau khi gỡ phân công, giáo viên sẽ không thể nhập điểm hoặc điểm danh cho lớp môn
                                này. Điểm số và dữ liệu đã lưu vẫn được giữ nguyên.
                            </span>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleDismiss}
                                className={SECONDARY_BTN}
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => onConfirmRemove({ setFormError })}
                                className="h-control-height px-5 rounded bg-red-600 text-white hover:bg-red-700 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50"
                            >
                                {isSubmitting ? 'Đang gỡ...' : 'Xác nhận gỡ phân công'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <UnsavedChangesModal
                isOpen={discardOpen}
                title="Bỏ thay đổi chưa lưu?"
                description="Dữ liệu bạn vừa nhập sẽ không được lưu lại."
                continueLabel="Tiếp tục"
                discardLabel="Hủy bỏ"
                onContinue={() => setDiscardOpen(false)}
                onDiscard={() => {
                    setDiscardOpen(false);
                    onClose();
                }}
            />
        </>
    );
}