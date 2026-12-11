import { RefreshCw, WifiOff } from 'lucide-react';
import { StatusStateCard } from './StatusStateCard';

/**
 * S-NETWORK · Lỗi kết nối / Hết thời gian chờ (Network / Timeout)
 * Tái sử dụng được khi gọi API thất bại hoặc mất kết nối.
 */
export function NetworkErrorScreen({
  onRetry,
  onGoHome,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center w-full ${className}`}>
      <StatusStateCard
        variant="warning"
        icon={<WifiOff className="w-7 h-7" />}
        badge="ERR_NETWORK · TIMEOUT"
        title="Không thể kết nối tới máy chủ"
        description="Yêu cầu tải dữ liệu quá thời gian chờ hoặc kết nối mạng bị gián đoạn. Vui lòng kiểm tra đường truyền và thử lại."
        primaryAction={{
          label: 'Thử lại',
          icon: <RefreshCw className="w-[18px] h-[18px]" />,
          onClick: onRetry,
        }}
        secondaryAction={{
          label: 'Quay về trang chính',
          onClick: onGoHome,
        }}
        className="max-w-lg w-full p-8"
      />
    </div>
  );
}
