import { NavLink } from 'react-router-dom';

/**
 * Cấu hình một mục điều hướng trong thanh menu bên trái.
 *
 * @typedef {object} SidebarNavItem
 * @property {string} to Đường dẫn route (ví dụ: `'/parent/announcements'`).
 * @property {string} icon Tên icon Material Symbols Outlined.
 * @property {string} label Nhãn hiển thị của mục điều hướng.
 * @property {number} [badgeCount] Số lượng thông báo mới hiển thị bằng vòng tròn đỏ (ẩn nếu `<= 0`).
 */

/**
 * Thanh điều hướng bên trái (Sidebar) dùng chung cho các phân hệ.
 *
 * Hiển thị cố định trên desktop (`lg:flex`) và mở dạng drawer trên mobile/tablet (`< lg`).
 *
 * @param {object} props Props của component `SidebarMenu`.
 * @param {string} [props.roleLabel='Phụ huynh'] Nhãn vai trò hiển thị phía trên danh sách menu.
 * @param {SidebarNavItem[]} [props.items=[]] Danh sách các mục điều hướng.
 * @param {string} [props.querySuffix=''] Chuỗi query giữ ngữ cảnh trên URL (ví dụ: `'?studentId=1'`).
 * @param {boolean} [props.isMobileOpen=false] Trạng thái mở drawer trên mobile/tablet.
 * @param {() => void} [props.onCloseMobile] Callback đóng drawer trên mobile/tablet.
 * @param {() => void} [props.onLogout] Callback xử lý khi bấm nút Đăng xuất.
 * @param {boolean} [props.isLoggingOut=false] Cờ khóa nút trong lúc đang gửi request đăng xuất.
 * @returns {import('react').JSX.Element} Thanh menu điều hướng bên trái.
 */
export default function SidebarMenu({
    roleLabel = 'Phụ huynh',
    items = [],
    querySuffix = '',
    isMobileOpen = false,
    onCloseMobile,
    onLogout,
    isLoggingOut = false,
}) {
    /**
     * Dựng nội dung bên trong `<aside>` dùng chung cho cả desktop và drawer di động.
     *
     * @param {boolean} isDrawer Cờ xác định đang render trong drawer mobile/tablet.
     * @returns {import('react').JSX.Element} Nội dung thanh điều hướng.
     */
    function renderInnerContent(isDrawer) {
        return (
            <>
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between gap-2 px-2 pt-2">
                        <div className="flex items-center gap-3 min-w-0">
                            <svg
                                width="32"
                                height="32"
                                viewBox="0 0 36 36"
                                fill="none"
                                aria-hidden="true"
                                className="shrink-0"
                            >
                                <rect width="36" height="36" rx="8" fill="#FFFFFF" fillOpacity="0.14" />
                                <path
                                    d="M8 17L18 10L28 17"
                                    stroke="#FFFFFF"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M11 19V25.5C11 26.05 11.45 26.5 12 26.5H18V19.5L11 19Z"
                                    fill="#93C5FD"
                                />
                                <path
                                    d="M25 19V25.5C25 26.05 24.55 26.5 24 26.5H18V19.5L25 19Z"
                                    fill="#FFFFFF"
                                />
                            </svg>
                            <div className="min-w-0">
                                <div className="font-title text-title-md text-on-primary-navy leading-tight">
                                    Sổ liên lạc điện tử
                                </div>
                                <div className="font-label text-label-sm text-on-navy-secondary mt-0.5">
                                    Kết nối cùng gia đình
                                </div>
                            </div>
                        </div>

                        {isDrawer && (
                            <button
                                type="button"
                                onClick={onCloseMobile}
                                aria-label="Đóng menu điều hướng"
                                className="w-9 h-9 rounded flex items-center justify-center text-on-primary-navy hover:bg-navy-hover transition-colors duration-state-change cursor-pointer shrink-0"
                            >
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    close
                                </span>
                            </button>
                        )}
                    </div>

                    <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
                        <span className="px-3 pb-1 font-label text-label-sm text-on-navy-secondary uppercase tracking-wider">
                            {roleLabel}
                        </span>

                        {items.map((item) => {
                            const count = Number(item.badgeCount || 0);
                            const badgeText = count > 99 ? '99+' : String(count);

                            return (
                                <NavLink
                                    key={item.to}
                                    to={`${item.to}${querySuffix}`}
                                    onClick={() => {
                                        if (isDrawer) {
                                            onCloseMobile?.();
                                        }
                                    }}
                                    className={({ isActive }) =>
                                        [
                                            'h-12 px-3 rounded flex items-center justify-between gap-2 transition-colors duration-state-change',
                                            isActive
                                                ? 'bg-primary-blue text-on-primary-blue shadow-sm'
                                                : 'text-on-primary-navy hover:bg-navy-hover',
                                        ].join(' ')
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <span className="flex items-center gap-3 min-w-0">
                                                <span
                                                    className={`material-symbols-outlined text-[20px] shrink-0 ${isActive ? 'text-on-primary-blue' : 'text-on-primary-navy'
                                                        }`}
                                                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                                                    aria-hidden="true"
                                                >
                                                    {item.icon}
                                                </span>
                                                <span
                                                    className={`font-body truncate ${isActive
                                                            ? 'text-body-strong text-on-primary-blue'
                                                            : 'text-body-md text-on-primary-navy'
                                                        }`}
                                                >
                                                    {item.label}
                                                </span>
                                            </span>

                                            {count > 0 && (
                                                <span
                                                    aria-label={`${count} thông báo mới`}
                                                    className="min-w-[20px] h-5 px-1.5 rounded-full bg-danger-strong text-on-danger-strong font-label text-label-sm inline-flex items-center justify-center shrink-0"
                                                >
                                                    {badgeText}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="pt-4 border-t border-on-navy-secondary/20 flex flex-col gap-3 px-2">
                    <div className="font-label text-label-sm text-on-navy-secondary">
                        Cổng thông tin nhà trường
                    </div>
                    <button
                        type="button"
                        onClick={onLogout}
                        disabled={isLoggingOut}
                        className="h-control-height px-3 rounded flex items-center gap-3 text-on-primary-navy hover:bg-navy-hover transition-colors duration-state-change text-left cursor-pointer disabled:opacity-60"
                    >
                        <span
                            className="material-symbols-outlined text-[20px] text-on-primary-navy"
                            aria-hidden="true"
                        >
                            logout
                        </span>
                        <span className="font-body text-body-strong text-on-primary-navy">
                            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                        </span>
                    </button>
                </div>
            </>
        );
    }

    return (
        <>
            {/* Sidebar cố định trên Desktop */}
            <aside className="hidden lg:flex w-64 shrink-0 bg-primary-navy text-on-primary-navy min-h-screen flex-col justify-between p-4 sticky top-0 h-screen">
                {renderInnerContent(false)}
            </aside>

            {/* Drawer Sidebar trên Mobile & Tablet */}
            {isMobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
                    <div
                        className="fixed inset-0 bg-text-primary/40"
                        onClick={onCloseMobile}
                        aria-hidden="true"
                    />
                    <aside className="relative w-64 shrink-0 bg-primary-navy text-on-primary-navy min-h-full flex flex-col justify-between p-4 z-10">
                        {renderInnerContent(true)}
                    </aside>
                </div>
            )}
        </>
    );
}