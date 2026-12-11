import { useCallback, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../app/AuthContext';
import AppFooter from '../components/AppFooter';
import AppHeader from '../components/AppHeader';
import SidebarMenu from '../components/SidebarMenu';

/**
 * Danh sách mục điều hướng chuẩn của phân hệ Quản trị viên (`A-02` -> `A-07`).
 *
 * @type {Array<{ to: string, icon: string, label: string }>}
 */
const ADMIN_NAV_ITEMS = [
    { to: '/admin/users', icon: 'manage_accounts', label: 'Tài khoản' },
    { to: '/admin/classes', icon: 'class', label: 'Lớp' },
    { to: '/admin/students', icon: 'school', label: 'Học sinh' },
    { to: '/admin/parent-students', icon: 'link', label: 'Liên kết' },
    { to: '/admin/teaching-assignments', icon: 'assignment_ind', label: 'Phân công' },
    { to: '/admin/audit-logs', icon: 'history', label: 'Nhật ký' },
];

/**
 * Layout cố định cho toàn bộ màn hình phân hệ Quản trị viên (`/admin/*`).
 *
 * Kết hợp `SidebarMenu`, `AppHeader`, `AppFooter` và render các trang `pages/admin/*.jsx`
 * thông qua `<Outlet context={...} />`.
 *
 * @returns {import('react').JSX.Element} Khung giao diện phân hệ Quản trị viên.
 */
export default function AdminLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    /**
     * Đăng xuất khỏi phiên làm việc hiện tại.
     *
     * @returns {Promise<void>}
     */
    const handleLogout = useCallback(async () => {
        if (isLoggingOut) {
            return;
        }
        setIsLoggingOut(true);
        try {
            await logout();
        } finally {
            setIsLoggingOut(false);
        }
    }, [isLoggingOut, logout]);

    /**
     * Đăng xuất và điều hướng về màn hình đăng nhập để đổi tài khoản.
     *
     * @returns {Promise<void>}
     */
    const handleSwitchAccount = useCallback(async () => {
        await handleLogout();
        navigate('/login', { replace: true });
    }, [handleLogout, navigate]);

    const currentPageTitle = useMemo(() => {
        const matched = ADMIN_NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));
        return matched ? matched.label : 'Tài khoản';
    }, [location.pathname]);

    const outletContext = useMemo(
        () => ({
            user,
            onSwitchAccount: handleSwitchAccount,
        }),
        [user, handleSwitchAccount]
    );

    return (
        <div className="min-h-screen flex bg-background text-text-primary font-body antialiased">
            <SidebarMenu
                roleLabel="Quản trị viên"
                items={ADMIN_NAV_ITEMS}
                isMobileOpen={isMobileMenuOpen}
                onCloseMobile={() => setIsMobileMenuOpen(false)}
                onLogout={handleLogout}
                isLoggingOut={isLoggingOut}
            />

            <div className="flex-1 min-w-0 flex flex-col">
                <AppHeader
                    roleLabel="Quản trị viên"
                    pageTitle={currentPageTitle}
                    userName={user?.fullName || 'Quản trị viên'}
                    onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
                />

                <main className="flex-1 p-page-mobile lg:p-page-desktop flex flex-col gap-6">
                    <Outlet context={outletContext} />
                    <AppFooter />
                </main>
            </div>
        </div>
    );
}