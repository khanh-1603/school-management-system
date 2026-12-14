import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, Info, Link2, Unlink, X } from 'lucide-react';
import SearchableSelect from '../../../components/SearchableSelect';
import UnsavedChangesModal from '../../../components/UnsavedChangesModal';

const SECONDARY_BTN =
    'h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-blue-100 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50';

export default function AdminParentLinkModals({
    activeModal,
    selectedLink,
    parents,
    students,
    defaultParentId,
    defaultStudentId,
    isSubmitting,
    onClose,
    onCreate,
    onConfirmRemove,
}) {
    const [parentId, setParentId] = useState('');
    const [studentId, setStudentId] = useState('');
    const [relationship, setRelationship] = useState('PARENT');
    const [fieldErrors, setFieldErrors] = useState({});
    const [conflictDetails, setConflictDetails] = useState(null);
    const [formError, setFormError] = useState('');
    const [discardOpen, setDiscardOpen] = useState(false);

    const isCreate = activeModal === 'create';
    const isRemove = activeModal === 'remove' && Boolean(selectedLink);

    useEffect(() => {
        setFieldErrors({});
        setConflictDetails(null);
        setFormError('');
        setDiscardOpen(false);
        if (activeModal === 'create') {
            setParentId(defaultParentId ? String(defaultParentId) : '');
            setStudentId(defaultStudentId ? String(defaultStudentId) : '');
            setRelationship('PARENT');
        }
    }, [activeModal, defaultParentId, defaultStudentId]);

    const parentOptions = useMemo(
        () =>
            (parents || [])
                .filter((p) => p?.isActive !== false)
                .map((p) => ({
                    value: String(p.id),
                    label: p.fullName,
                    sublabel: p.email || '',
                })),
        [parents]
    );

    const studentOptions = useMemo(
        () =>
            (students || []).map((s) => {
                const clsLabel = s.className || s.classCode;
                const sublabel = [s.studentCode, clsLabel ? `(${clsLabel})` : '']
                    .filter(Boolean)
                    .join(' ');
                return {
                    value: String(s.id),
                    label: s.fullName,
                    sublabel,
                };
            }),
        [students]
    );

    const isDirty = useMemo(() => {
        if (!isCreate) return false;
        return Boolean(
            (parentId && parentId !== String(defaultParentId || '')) ||
            (studentId && studentId !== String(defaultStudentId || '')) ||
            relationship !== 'PARENT'
        );
    }, [isCreate, parentId, studentId, relationship, defaultParentId, defaultStudentId]);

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

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {
            parentId: !parentId ? 'Vui lòng chọn tài khoản phụ huynh.' : '',
            studentId: !studentId ? 'Vui lòng chọn hồ sơ học sinh.' : '',
        };
        setFieldErrors(nextErrors);
        setFormError('');

        if (nextErrors.parentId || nextErrors.studentId) return;

        onCreate(
            {
                parentId,
                studentId,
                relationship,
            },
            { setConflictDetails, setFormError }
        );
    };

    const hasConflict = Boolean(conflictDetails);

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="parent-link-modal-title"
                onClick={(e) => {
                    if (e.target === e.currentTarget) handleDismiss();
                }}
            >
                {isCreate && (
                    <div className="bg-surface border border-border-strong rounded-lg sm:rounded-md w-full max-w-lg p-6 shadow-xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${hasConflict
                                            ? 'bg-danger-soft text-on-danger-soft border border-danger/30'
                                            : 'bg-soft-blue text-on-soft-blue border border-border-strong'
                                        }`}
                                >
                                    {hasConflict ? (
                                        <AlertCircle className="w-5 h-5" />
                                    ) : (
                                        <Link2 className="w-5 h-5" />
                                    )}
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <h2
                                        id="parent-link-modal-title"
                                        className="font-headline text-headline-md text-text-primary"
                                    >
                                        Tạo liên kết phụ huynh
                                    </h2>
                                    <p className="font-body text-body-md text-text-secondary">
                                        {hasConflict
                                            ? 'Không thể lưu do trùng dữ liệu hiện có'
                                            : 'Gán tài khoản phụ huynh với hồ sơ học sinh'}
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

                        {hasConflict && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 px-4 py-3.5 rounded bg-danger-soft border border-danger/30 text-on-danger-soft"
                            >
                                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                                <div className="flex flex-col gap-1">
                                    <div className="font-body text-body-strong">
                                        Liên kết đã tồn tại (409 Conflict)
                                    </div>
                                    <div className="font-body text-body-md">{conflictDetails.message}</div>
                                </div>
                            </div>
                        )}

                        {formError && !hasConflict && (
                            <div
                                role="alert"
                                className="px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft font-body text-body-md"
                            >
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateSubmit} noValidate className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Phụ huynh *</span>
                                <SearchableSelect
                                    options={parentOptions}
                                    value={parentId}
                                    placeholder="-- Chọn tài khoản phụ huynh --"
                                    searchPlaceholder="Gõ tên hoặc email phụ huynh..."
                                    hasError={hasConflict || Boolean(fieldErrors.parentId)}
                                    ariaInvalid={hasConflict || Boolean(fieldErrors.parentId) ? 'true' : undefined}
                                    onChange={(nextVal) => {
                                        setParentId(nextVal);
                                        setFieldErrors((p) => ({ ...p, parentId: '' }));
                                        if (hasConflict) setConflictDetails(null);
                                    }}
                                />
                                {fieldErrors.parentId && (
                                    <span className="font-label text-label-sm text-danger-strong">
                                        {fieldErrors.parentId}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Học sinh *</span>
                                <SearchableSelect
                                    options={studentOptions}
                                    value={studentId}
                                    placeholder="-- Chọn hồ sơ học sinh --"
                                    searchPlaceholder="Gõ tên, mã HS hoặc tên lớp..."
                                    hasError={hasConflict || Boolean(fieldErrors.studentId)}
                                    ariaInvalid={hasConflict || Boolean(fieldErrors.studentId) ? 'true' : undefined}
                                    onChange={(nextVal) => {
                                        setStudentId(nextVal);
                                        setFieldErrors((p) => ({ ...p, studentId: '' }));
                                        if (hasConflict) setConflictDetails(null);
                                    }}
                                />
                                {fieldErrors.studentId && (
                                    <span className="font-label text-label-sm text-danger-strong">
                                        {fieldErrors.studentId}
                                    </span>
                                )}
                            </div>

                            <label className="flex flex-col gap-1.5">
                                <span className="font-label text-label-md text-text-primary">Quan hệ *</span>
                                <select
                                    value={relationship}
                                    onChange={(e) => setRelationship(e.target.value)}
                                    className="h-control-height px-3.5 rounded border border-border-strong bg-surface font-body text-body-md text-text-primary truncate whitespace-nowrap overflow-hidden focus:border-2 focus:border-primary-navy focus:ring-0 outline-none cursor-pointer"
                                >
                                    <option value="PARENT">Phụ huynh</option>
                                    <option value="GUARDIAN">Người giám hộ</option>
                                </select>
                            </label>

                            {!hasConflict && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-3 px-4 py-3 rounded bg-info-soft border border-info/30 text-on-info-soft"
                                >
                                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                                    <span className="font-body text-body-md">
                                        Mỗi cặp phụ huynh – học sinh chỉ được liên kết một lần. Phụ huynh sẽ thấy
                                        điểm số, điểm danh và gửi đơn xin nghỉ cho học sinh này.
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
                                    disabled={isSubmitting || hasConflict}
                                    className="h-control-height px-5 rounded bg-primary-blue text-white hover:bg-blue-700 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Đang lưu...' : 'Lưu liên kết'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {isRemove && (
                    <div className="bg-surface border border-border-strong rounded-lg sm:rounded-md w-full max-w-lg p-6 shadow-xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-danger-soft text-on-danger-soft border border-danger/30 flex items-center justify-center shrink-0">
                                    <Unlink className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <h2
                                        id="parent-link-modal-title"
                                        className="font-headline text-headline-md text-text-primary"
                                    >
                                        Gỡ liên kết phụ huynh?
                                    </h2>
                                    <p className="font-body text-body-md text-text-secondary">
                                        Thao tác này sẽ thu hồi quyền theo dõi học sinh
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-background border border-border rounded p-3.5">
                            <div className="flex flex-col gap-0.5">
                                <span className="font-label text-label-sm text-text-secondary">Phụ huynh</span>
                                <span className="font-body text-body-strong text-text-primary">
                                    {selectedLink.parentName}
                                </span>
                                <span className="font-body text-body-md text-text-secondary">
                                    {selectedLink.parentEmail}
                                </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className="font-label text-label-sm text-text-secondary">Học sinh</span>
                                <span className="font-body text-body-strong text-text-primary">
                                    {selectedLink.studentName}
                                </span>
                                <span className="font-body text-body-md tabular-nums text-text-secondary">
                                    {selectedLink.className
                                        ? `${selectedLink.studentCode} · ${selectedLink.className}`
                                        : selectedLink.studentCode}
                                </span>
                            </div>
                        </div>

                        <div
                            role="alert"
                            className="flex items-start gap-3 px-4 py-3 rounded bg-danger-soft border border-danger/30 text-on-danger-soft"
                        >
                            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                            <span className="font-body text-body-md">
                                Sau khi gỡ liên kết, phụ huynh sẽ không còn xem được kết quả học tập, lịch sử điểm
                                danh hay gửi đơn xin nghỉ cho học sinh này.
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
                                {isSubmitting ? 'Đang gỡ...' : 'Xác nhận gỡ liên kết'}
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