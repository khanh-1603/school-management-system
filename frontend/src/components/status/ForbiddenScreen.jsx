import { ShieldAlert } from 'lucide-react';
import { StatusStateCard } from './StatusStateCard';

/**
 * S-403 · Không có quyền truy cập (Forbidden)
 * Tái sử dụng được trong bất kỳ route hoặc layout nào.
 */
export function ForbiddenScreen({
  userRole = 'Phụ huynh',
  userName = 'Nguyễn Văn Hùng',
  targetArea = 'Quản trị hệ thống',
  onGoHome,
  onSwitchAccount,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center w-full ${className}`}>
      <StatusStateCard
        variant="danger"
        icon={<ShieldAlert className="w-7 h-7" />}
        badge="HTTP 403 · Forbidden"
        title="Bạn không có quyền truy cập trang này"
        description={`Tài khoản hiện tại (${userRole} · ${userName}) không được phép truy cập khu vực ${targetArea}.`}
        primaryAction={{
          label: 'Quay về trang chính',
          onClick: onGoHome,
        }}
        secondaryAction={{
          label: 'Đổi tài khoản',
          onClick: onSwitchAccount,
        }}
        className="max-w-lg w-full p-8"
      />
    </div>
  );
}
