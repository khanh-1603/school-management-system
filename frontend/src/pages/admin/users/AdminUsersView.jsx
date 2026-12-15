import { CheckCircle2, Info, Search, UserPlus, X } from 'lucide-react';
import { EmptyStateScreen } from '../../../components/status';
import AdminUserModals, { isUserLocked, ROLE_LABELS } from './AdminUserModals';

const ROLE_FILTER_OPTIONS = [
    { value: '', label: 'Tất cả vai trò' },
    { value: 'PARENT', label: 'Phụ huynh' },
    { value: 'TEACHER', label: 'Giáo viên' },
    { value: 'ADMIN', label: 'Quản trị' },
];

export default function AdminUsersView({
    users,
    currentUserId,
    roleFilter,
    searchInput,
    onSearchInputChange,
    onRoleChange,
    onResetFilters,
    onReload,
    isRefetching,
    toastMessage,
    onClearToast,
    activeModal,
    selectedUser,
    isSubmitting,
    onOpenCreate,
    onOpenManage,
    onSetModal,
    onCloseAllModals,
    onCreate,
    onPatch,
}) {
    const hasFilters = Boolean(roleFilter || searchInput.trim());

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-text-primary">Tài khoản</h1>
                <p className="font-body text-body-md text-text-secondary">
                    Quản lý tài khoản và trạng thái truy cập hệ thống.
                </p>
            </div>

            <div
                role="alert"
                className="flex items-center gap-3 px-4 py-3.5 rounded bg-info-soft border border-info/30 text-on-info-soft"
            >
                <Info className="w-5 h-5 shrink-0" />
                <span className="font-body text-body-strong">
                    Trạng thái hoạt động và mở khóa đăng nhập là hai thao tác riêng biệt.
                </span>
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

            <section className="bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-5">
                {/* Hàng thanh công cụ: Bộ lọc bên trái + Nút tạo bên phải */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                    {/* Cụm bên trái: các ô lọc co gọn theo nội dung, tự xuống hàng khi hết chỗ */}
                    <div className="flex flex-wrap items-end gap-3">
                        {/* Ô tìm kiếm: chỉnh w-56 / w-64 / sm:w-72 tùy độ dài bạn muốn */}
                        <label className="flex flex-col gap-1.5 w-60 sm:w-72">
                            <span className="font-label text-label-md text-text-primary">Tìm tài khoản</span>
                            <div className="relative flex items-center">
                                <Search className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none" />
                                <input
                                    type="search"
                                    value={searchInput}
                                    onChange={(e) => onSearchInputChange(e.target.value)}
                                    placeholder="Nhập tên hoặc email"
                                    className="w-full h-control-height pl-9 pr-3 rounded border border-border-strong bg-surface font-body text-body-md text-text-primary placeholder:text-text-muted focus:border-2 focus:border-primary-navy focus:ring-0 outline-none"
                                />
                            </div>
                        </label>

                        {/* Dropdown Vai trò: w-fit giúp khung tự ôm sát chữ "Phụ huynh" */}
                        {/* Dropdown Vai trò */}
                        <label className="flex flex-col gap-1.5 w-fit">
                            <span className="font-label text-label-md text-text-primary">Vai trò</span>
                            <select
                                value={roleFilter}
                                onChange={(e) => onRoleChange(e.target.value)}
                                className="w-fit h-control-height pl-3.5 pr-8 rounded border border-border-strong bg-surface font-body text-body-md text-text-primary focus:border-2 focus:border-primary-navy focus:ring-0 outline-none cursor-pointer"
                            >
                                {ROLE_FILTER_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {/* Nút hành động: w-fit + self-start để Mobile không kéo dài 100%, Tablet không phình to */}
                    <button
                        type="button"
                        onClick={onOpenCreate}
                        className="w-fit self-start md:self-auto shrink-0 h-control-height px-4 sm:px-5 rounded bg-primary-blue text-on-primary-blue hover:bg-primary-blue-hover font-body text-body-strong inline-flex items-center gap-2 cursor-pointer"
                    >
                        <UserPlus className="w-4 h-4" />
                        <span>Tạo tài khoản</span>
                    </button>
                </div>

                <div className={isRefetching ? 'opacity-60 pointer-events-none transition-opacity' : 'transition-opacity'}>
                    {users.length === 0 ? (
                        <EmptyStateScreen
                            showFilters={false}
                            emptyTitle="Không có tài khoản phù hợp"
                            emptyDescription={
                                hasFilters
                                    ? 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc vai trò.'
                                    : 'Chưa có tài khoản nào trong danh sách.'
                            }
                            primaryActionLabel={hasFilters ? 'Xóa bộ lọc' : 'Tạo tài khoản'}
                            onPrimaryAction={hasFilters ? onResetFilters : onOpenCreate}
                            secondaryActionLabel="Tải lại"
                            onReload={onReload}
                        />
                    ) : (
                        <div className="border border-border-strong rounded-md overflow-x-auto bg-surface">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-soft-blue border-b border-border-strong">
                                    <tr>
                                        <th className="md:sticky md:left-0 md:z-10 bg-soft-blue px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary">
                                            Họ và tên / Email
                                        </th>
                                        <th className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary">Vai trò</th>
                                        <th className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary">Hoạt động</th>
                                        <th className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {users.map((item) => {
                                        const locked = isUserLocked(item);
                                        return (
                                            <tr key={item.id} className="group hover:bg-background transition-colors">
                                                <td className="md:sticky md:left-0 md:z-10 bg-surface group-hover:bg-background px-3 py-2.5 sm:px-5 sm:py-3.5 transition-colors">
                                                    <div className="font-body text-body-strong text-text-primary">{item.fullName}</div>
                                                    <div className="font-body text-body-md text-text-secondary tabular-nums">
                                                        {item.email}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 font-body text-body-md text-text-primary whitespace-nowrap">
                                                    {ROLE_LABELS[item.role] || item.role}
                                                </td>
                                                <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {item.isActive ? (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-soft text-on-success-soft border border-success/25 font-label text-label-sm">
                                                                Đang hoạt động
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-danger-soft text-on-danger-soft border border-danger/30 font-label text-label-sm">
                                                                Vô hiệu hóa
                                                            </span>
                                                        )}
                                                        {locked && (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-soft text-on-warning-soft border border-warning/30 font-label text-label-sm">
                                                                Bị khóa đăng nhập
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenManage(item)}
                                                        className="h-control-height px-4 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong cursor-pointer"
                                                    >
                                                        Quản lý
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            <AdminUserModals
                activeModal={activeModal}
                user={selectedUser}
                currentUserId={currentUserId}
                isSubmitting={isSubmitting}
                onSetModal={onSetModal}
                onCloseAll={onCloseAllModals}
                onCreate={onCreate}
                onPatch={onPatch}
            />
        </div>
    );
}