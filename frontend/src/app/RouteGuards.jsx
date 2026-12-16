import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  ForbiddenScreen,
  LoadingStateScreen,
  NetworkErrorScreen,
} from '../components/status';
import { getHomePathByRole } from '../constants/roles';

const ROLE_LABELS = {
  PARENT: 'Phụ huynh',
  TEACHER: 'Giáo viên',
  ADMIN: 'Quản trị viên',
};

const AREA_LABELS = {
  PARENT: 'Khu vực Phụ huynh',
  TEACHER: 'Khu vực Giáo viên',
  ADMIN: 'Quản trị hệ thống',
};

/**
 * Màn hình chờ hoặc báo lỗi kết nối trong lúc kiểm tra phiên ban đầu.
 * Không tự chuyển về `/login` khi gặp lỗi mạng hoặc 500.
 */
function SessionCheckGate({ status, onRetry }) {
  const navigate = useNavigate();

  if (status === 'checking') {
    return (
      <main className="min-h-screen bg-background p-page-mobile lg:p-page-desktop">
        <LoadingStateScreen
          title="Đang xác thực phiên làm việc"
          description="Vui lòng chờ trong giây lát..."
          showFilters={false}
          showKpis={false}
          showTable={false}
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-page-mobile lg:p-page-desktop flex items-center justify-center">
      <div className="w-full max-w-2xl">
        <NetworkErrorScreen
          onRetry={onRetry}
          onGoHome={() => navigate('/login', { replace: true })}
        />
      </div>
    </main>
  );
}

/**
 * Route guard yêu cầu người dùng đã đăng nhập và (tùy chọn) thuộc danh sách vai trò cho phép.
 */
export function RequireAuth({ allowedRoles }) {
  const navigate = useNavigate();
  const { status, user, sessionExpired, checkSession, logout } = useAuth();

  if (status === 'checking' || status === 'error') {
    return <SessionCheckGate status={status} onRetry={checkSession} />;
  }

  if (status === 'unauthenticated' || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={sessionExpired ? { sessionExpired: true } : undefined}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homePath = getHomePathByRole(user.role);
    const targetArea =
      allowedRoles.map((role) => AREA_LABELS[role] || role).join(', ') ||
      'Khu vực hạn chế';

    const handleSwitchAccount = async () => {
      try {
        await logout();
      } finally {
        navigate('/login', { replace: true });
      }
    };

    return (
      <main className="min-h-screen bg-background p-page-mobile lg:p-page-desktop flex items-center justify-center">
        <div className="w-full max-w-2xl">
          <ForbiddenScreen
            userRole={ROLE_LABELS[user.role] || user.role}
            userName={user.fullName || 'Người dùng'}
            targetArea={targetArea}
            onGoHome={() => navigate(homePath, { replace: true })}
            onSwitchAccount={handleSwitchAccount}
          />
        </div>
      </main>
    );
  }

  return <Outlet />;
}

/**
 * Route guard cho các trang chỉ dành cho người chưa đăng nhập (như `/login`).
 * Nếu đã có phiên hợp lệ, tự động chuyển hướng sang màn hình mặc định theo vai trò.
 */
export function GuestOnly() {
  const { status, user, checkSession } = useAuth();

  if (status === 'checking' || status === 'error') {
    return <SessionCheckGate status={status} onRetry={checkSession} />;
  }

  if (status === 'authenticated' && user) {
    return <Navigate to={getHomePathByRole(user.role)} replace />;
  }

  return <Outlet />;
}