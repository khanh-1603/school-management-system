import { ClipboardList, SearchX } from "lucide-react";
import { ForbiddenScreen, NetworkErrorScreen, StatusStateCard } from "../../../components/status";

export default function ParentAttendanceState({
  error,
  hasFilters,
  userName,
  onRetry,
  onResetFilters,
  onGoHome,
  onSwitchAccount,
}) {
  if (error?.kind === "forbidden") {
    return (
      <ForbiddenScreen
        userRole="Phụ huynh"
        userName={userName}
        targetArea="Lịch sử điểm danh của học sinh"
        onGoHome={onGoHome}
        onSwitchAccount={onSwitchAccount}
      />
    );
  }
  if (error?.kind === "network") return <NetworkErrorScreen onRetry={onRetry} onGoHome={onGoHome} />;
  if (error) {
    return (
      <StatusStateCard
        variant="warning"
        icon={<SearchX className="w-7 h-7" aria-hidden="true" />}
        title="Không tìm thấy lịch sử điểm danh"
        description={error.message}
        primaryAction={{ label: "Về danh sách học sinh", onClick: onGoHome }}
        secondaryAction={{ label: "Thử lại", onClick: onRetry }}
        className="p-3.5 sm:p-6"
      />
    );
  }
  return (
    <StatusStateCard
      icon={<ClipboardList className="w-7 h-7" aria-hidden="true" />}
      title={hasFilters ? "Không có kết quả phù hợp" : "Chưa có lịch sử điểm danh"}
      description={
        hasFilters
          ? "Thử thay đổi từ khóa hoặc trạng thái điểm danh."
          : "Lịch sử sẽ hiển thị khi giáo viên ghi nhận điểm danh cho học sinh."
      }
      primaryAction={{
        label: hasFilters ? "Xóa bộ lọc" : "Tải lại",
        onClick: hasFilters ? onResetFilters : onRetry,
      }}
      className="p-3.5 sm:p-6"
    />
  );
}
