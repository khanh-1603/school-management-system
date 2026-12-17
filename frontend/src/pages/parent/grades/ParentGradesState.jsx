import { GraduationCap, SearchX } from "lucide-react";
import { ForbiddenScreen, NetworkErrorScreen, StatusStateCard } from "../../../components/status";

export default function ParentGradesState({ error, userName, onRetry, onGoHome, onSwitchAccount }) {
  if (error?.kind === "forbidden")
    return (
      <ForbiddenScreen
        userRole="Phụ huynh"
        userName={userName}
        targetArea="Kết quả học tập của học sinh"
        onGoHome={onGoHome}
        onSwitchAccount={onSwitchAccount}
      />
    );
  if (error?.kind === "network") return <NetworkErrorScreen onRetry={onRetry} onGoHome={onGoHome} />;
  if (error)
    return (
      <StatusStateCard
        variant="warning"
        icon={<SearchX className="w-7 h-7" aria-hidden="true" />}
        title={error.kind === "not_found" ? "Không tìm thấy bảng điểm" : "Bộ lọc bảng điểm chưa hợp lệ"}
        description={error.message}
        primaryAction={{ label: "Về danh sách học sinh", onClick: onGoHome }}
        secondaryAction={{ label: "Thử lại", onClick: onRetry }}
        className="p-3.5 sm:p-6"
      />
    );
  return (
    <StatusStateCard
      icon={<GraduationCap className="w-7 h-7" aria-hidden="true" />}
      title="Chưa có dữ liệu điểm"
      description="Nhà trường chưa cập nhật điểm trong năm học và học kỳ đang chọn."
      primaryAction={{ label: "Tải lại", onClick: onRetry }}
      className="p-3.5 sm:p-6"
    />
  );
}
