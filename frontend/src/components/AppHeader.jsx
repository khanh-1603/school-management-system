/**
 * Lấy 2 chữ cái viết tắt từ họ và tên tiếng Việt để hiển thị trong vòng tròn avatar.
 *
 * @param {string} fullName Họ và tên đầy đủ của người dùng.
 * @returns {string} Hai ký tự viết tắt in hoa.
 */
function getInitials(fullName) {
    const parts = String(fullName || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (parts.length === 0) {
        return 'ND';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[parts.length - 2].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

/**
 * Thanh tiêu đề trên cùng (Top Header Bar) dùng chung cho các màn hình sau đăng nhập.
 *
 * @param {object} props Props của component `AppHeader`.
 * @param {string} [props.roleLabel='Phụ huynh'] Nhãn vai trò hiển thị ở breadcrumb và dưới tên người dùng.
 * @param {string} [props.pageTitle='Thông báo lớp'] Tên màn hình hiện tại ở breadcrumb.
 * @param {string} [props.userName='Người dùng'] Họ và tên người dùng đang đăng nhập.
 * @param {number} [props.mobileBadgeCount=0] Số thông báo mới hiển thị ở nút 3 sọc trên mobile/tablet.
 * @param {() => void} [props.onOpenMobileMenu] Callback mở drawer menu trên mobile/tablet.
 * @returns {import('react').JSX.Element} Thanh header trên cùng.
 */
export default function AppHeader({
    roleLabel = 'Phụ huynh',
    pageTitle = 'Thông báo lớp',
    userName = 'Người dùng',
    mobileBadgeCount = 0,
    onOpenMobileMenu,
}) {
    const initials = getInitials(userName);
    const count = Number(mobileBadgeCount || 0);
    const badgeText = count > 99 ? '99+' : String(count);

    return (
        <header className="h-20 bg-surface border-b border-border px-page-mobile lg:px-page-desktop flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
                {/* Nút 3 sọc cho điện thoại và tablet */}
                <button
                    type="button"
                    onClick={onOpenMobileMenu}
                    aria-label="Mở menu điều hướng"
                    className="lg:hidden relative w-10 h-10 rounded border border-border-strong bg-surface text-text-primary hover:bg-soft-blue/40 hover:border-primary-blue flex items-center justify-center transition-colors duration-state-change cursor-pointer shrink-0"
                >
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        menu
                    </span>
                    {count > 0 && (
                        <span
                            aria-label={`${count} thông báo mới`}
                            className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-danger-strong text-on-danger-strong font-label text-label-sm inline-flex items-center justify-center ring-2 ring-surface"
                        >
                            {badgeText}
                        </span>
                    )}
                </button>

                <div className="flex items-center gap-2 font-label text-label-md text-text-secondary truncate">
                    <span>{roleLabel}</span>
                    <span aria-hidden="true">/</span>
                    <span className="text-text-primary truncate">{pageTitle}</span>
                </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
                <div className="w-9 h-9 rounded-full bg-soft-blue text-on-soft-blue flex items-center justify-center font-label text-label-md">
                    {initials}
                </div>
                <div className="flex flex-col">
                    <span className="font-body text-body-strong text-text-primary leading-tight">
                        {userName}
                    </span>
                    <span className="font-label text-label-sm text-text-secondary">{roleLabel}</span>
                </div>
            </div>
        </header>
    );
}