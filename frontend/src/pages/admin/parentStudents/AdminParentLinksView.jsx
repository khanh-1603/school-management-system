import { useMemo } from 'react';
import { CheckCircle2, Link2, X } from 'lucide-react';
import SearchableSelect from '../../../components/SearchableSelect';
import { EmptyStateScreen } from '../../../components/status';
import AdminParentLinkModals from './AdminParentLinkModals';

export default function AdminParentLinksView({
    links,
    parents,
    students,
    parentFilter,
    studentFilter,
    onParentFilterChange,
    onStudentFilterChange,
    onResetFilters,
    onReload,
    isRefetching,
    toastMessage,
    onClearToast,
    activeModal,
    selectedLink,
    isSubmitting,
    onOpenCreate,
    onOpenRemove,
    onCloseModal,
    onCreate,
    onConfirmRemove,
}) {
    const hasFilters = Boolean(parentFilter || studentFilter);

    const parentOptions = useMemo(
        () =>
            parents.map((p) => ({
                value: String(p.id),
                label: p.fullName,
                sublabel: p.email || '',
            })),
        [parents]
    );

    const studentOptions = useMemo(
        () =>
            students.map((s) => {
                const clsLabel = s.className || s.classCode;
                const sublabel = [s.studentCode, clsLabel].filter(Boolean).join(' · ');
                return {
                    value: String(s.id),
                    label: s.fullName,
                    sublabel,
                };
            }),
        [students]
    );

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-text-primary">Liên kết phụ huynh</h1>
                <p className="font-body text-body-md text-text-secondary">
                    Liên kết học sinh với phụ huynh hoặc người giám hộ.
                </p>
            </div>

            {toastMessage && (
                <div
                    role="status"
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded bg-success-soft border border-success/30 text-on-success-soft"
                >
                    <div className="flex items-center gap-2.5 text-body-strong">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>{toastMessage}</span>
                    </div>
                    <button
                        type="button"
                        onClick={onClearToast}
                        aria-label="Đóng thông báo"
                        className="p-1 rounded hover:bg-success/10 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            <section className="bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                    {/* Div 1: 2 dropdown lọc luôn nằm chung 1 dòng trên cả mobile, tablet và laptop */}
                    <div className="grid grid-cols-2 md:flex md:items-end gap-2 sm:gap-3 w-full md:w-auto md:flex-1 min-w-0">
                        <div className="flex flex-col gap-1.5 min-w-0 md:w-60 lg:w-64">
                            <span className="font-label text-label-md text-text-primary">Phụ huynh</span>
                            <SearchableSelect
                                options={parentOptions}
                                value={parentFilter}
                                onChange={onParentFilterChange}
                                emptyOptionLabel="Tất cả phụ huynh"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5 min-w-0 md:w-60 lg:w-64">
                            <span className="font-label text-label-md text-text-primary">Học sinh</span>
                            <SearchableSelect
                                options={studentOptions}
                                value={studentFilter}
                                onChange={onStudentFilterChange}
                                emptyOptionLabel="Tất cả học sinh"
                            />
                        </div>
                    </div>

                    {/* Div 2: Mobile xuống hàng 2 neo sát góc phải; từ Tablet (md) trở lên nằm cùng 1 hàng */}
                    <div className="flex justify-end md:block shrink-0">
                        <button
                            type="button"
                            onClick={onOpenCreate}
                            className="w-fit h-control-height px-4 sm:px-5 rounded bg-primary-blue text-on-primary-blue hover:bg-primary-blue-hover active:ring-2 active:ring-primary-navy transition-colors duration-state-change inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Link2 className="w-4 h-4" />
                            <span className="font-body text-body-strong">Tạo liên kết</span>
                        </button>
                    </div>
                </div>

                <div
                    className={`transition-opacity duration-state-change ${isRefetching ? 'opacity-60 pointer-events-none' : ''
                        }`}
                >
                    {links.length === 0 ? (
                        <EmptyStateScreen
                            title="Danh sách liên kết phụ huynh"
                            description="Liên kết học sinh với phụ huynh hoặc người giám hộ."
                            showFilters={false}
                            emptyTitle="Chưa có liên kết phụ huynh phù hợp"
                            emptyDescription={
                                hasFilters
                                    ? 'Không tìm thấy liên kết nào khớp với bộ lọc đang chọn. Hãy thử xóa bộ lọc.'
                                    : 'Chưa có liên kết phụ huynh – học sinh nào trong hệ thống.'
                            }
                            primaryActionLabel={hasFilters ? 'Xóa bộ lọc' : 'Tạo liên kết'}
                            secondaryActionLabel="Tải lại"
                            onPrimaryAction={hasFilters ? onResetFilters : onOpenCreate}
                            onReload={onReload}
                        />
                    ) : (
                        <div className="border border-border-strong rounded-md overflow-x-auto bg-surface">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-soft-blue border-b border-border-strong">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="md:sticky md:left-0 md:z-10 bg-soft-blue px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary whitespace-nowrap"
                                        >
                                            Phụ huynh
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary whitespace-nowrap"
                                        >
                                            Học sinh
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary whitespace-nowrap"
                                        >
                                            Quan hệ
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary text-center w-44 whitespace-nowrap"
                                        >
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {links.map((item) => (
                                        <tr
                                            key={item.rowKey}
                                            className="group hover:bg-background transition-colors duration-state-change"
                                        >
                                            <td className="md:sticky md:left-0 md:z-10 bg-surface group-hover:bg-background px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap transition-colors duration-state-change">
                                                <div className="font-body text-body-strong text-text-primary">
                                                    {item.parentName}
                                                </div>
                                                <div className="font-body text-body-md text-text-secondary">
                                                    {item.parentEmail}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap">
                                                <div className="font-body text-body-strong text-text-primary">
                                                    {item.studentName}
                                                </div>
                                                <div className="font-body text-body-md tabular-nums text-text-secondary">
                                                    {item.studentCode}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-body text-body-md text-text-primary whitespace-nowrap">
                                                {item.relationshipLabel}
                                            </td>
                                            <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-center whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenRemove(item)}
                                                    className="h-control-height px-4 rounded bg-danger-soft text-on-danger-soft border border-danger/30 hover:bg-danger/15 font-body text-body-strong transition-colors duration-state-change cursor-pointer"
                                                >
                                                    Gỡ liên kết
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            <AdminParentLinkModals
                activeModal={activeModal}
                selectedLink={selectedLink}
                parents={parents}
                students={students}
                defaultParentId={parentFilter}
                defaultStudentId={studentFilter}
                isSubmitting={isSubmitting}
                onClose={onCloseModal}
                onCreate={onCreate}
                onConfirmRemove={onConfirmRemove}
            />
        </div>
    );
}