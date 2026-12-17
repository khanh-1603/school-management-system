import { AlertCircle, FileText, Info, Plus, RefreshCw, SearchX } from "lucide-react";
import { ForbiddenScreen, NetworkErrorScreen, StatusStateCard } from "../../../components/status";
import ParentLeaveRequestsTable from "./ParentLeaveRequestsTable";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, STATUS_OPTIONS } from "./leaveRequestHelpers";
function LeaveErrorState({ error, onRetry, onGoHome, onSwitchAccount, userName }) {
  if (error.kind === "forbidden") {
    return (
      <ForbiddenScreen
        userRole="Phụ huynh"
        userName={userName}
        targetArea="Đơn xin nghỉ của học sinh"
        onGoHome={onGoHome}
        onSwitchAccount={onSwitchAccount}
      />
    );
  }
  if (error.kind === "network") return <NetworkErrorScreen onRetry={onRetry} onGoHome={onGoHome} />;
  return (
    <StatusStateCard
      variant="warning"
      icon={<SearchX className="w-7 h-7" aria-hidden="true" />}
      title={error.kind === "not_found" ? "Không tìm thấy đơn xin nghỉ" : "Không thể tải danh sách đơn"}
      description={error.message}
      primaryAction={{ label: "Về danh sách học sinh", onClick: onGoHome }}
      secondaryAction={{ label: "Thử lại", onClick: onRetry }}
      className="p-3.5 sm:p-6"
    />
  );
}

export default function ParentLeaveRequestsPanel({
  busy,
  filter,
  error,
  hideTable,
  data,
  actions,
  successMessage,
  onFilterChange,
  onGoHome,
  onSwitchAccount,
  userName,
}) {
  return (
    <section className="min-w-0 bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="min-w-0 w-full md:flex-1 md:max-w-xs flex flex-col gap-1.5 text-body-strong">
          <label htmlFor="parent-leave-status">Trạng thái</label>
          <select
            id="parent-leave-status"
            value={filter}
            disabled={busy}
            onChange={(event) => onFilterChange(event.target.value)}
            className="h-control-height w-full min-w-0 max-w-full truncate whitespace-nowrap overflow-hidden px-3 rounded border border-border-strong bg-surface text-body-md focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={actions.onOpenCreate}
          disabled={busy || Boolean(error)}
          className={`${PRIMARY_BUTTON} w-full md:w-auto`}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          Tạo đơn nghỉ
        </button>
      </div>

      <div className="rounded border border-info/30 bg-info-soft text-on-info-soft px-4 py-3 flex items-start gap-2 text-body-md">
        <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
        <p>Bạn chỉ có thể sửa đơn của mình khi đơn đang chờ duyệt.</p>
      </div>
      {successMessage && (
        <p
          role="status"
          className="rounded border border-success/30 bg-success-soft text-on-success-soft px-4 py-3 text-body-md"
        >
          {successMessage}
        </p>
      )}
      {data.isRefetching && (
        <p role="status" className="text-body-md text-text-secondary inline-flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
          Đang cập nhật danh sách...
        </p>
      )}

      {hideTable ? (
        <LeaveErrorState
          error={error}
          onRetry={data.refresh}
          onGoHome={onGoHome}
          onSwitchAccount={onSwitchAccount}
          userName={userName}
        />
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="rounded border border-danger/30 bg-danger-soft text-on-danger-soft p-3 flex flex-wrap items-center gap-2 text-body-md"
            >
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p className="flex-1">Chưa thể cập nhật danh sách. Dữ liệu đang hiển thị có thể đã thay đổi.</p>
              <button type="button" onClick={data.refresh} disabled={busy} className={SECONDARY_BUTTON}>
                Thử lại
              </button>
            </div>
          )}
          <div
            aria-busy={data.isRefetching}
            inert={data.isRefetching || undefined}
            className={`min-w-0 ${data.isRefetching ? "opacity-60" : ""}`}
          >
            {data.items.length ? (
              <ParentLeaveRequestsTable
                items={data.items}
                disabled={busy || Boolean(error)}
                onOpenEdit={actions.onOpenEdit}
              />
            ) : (
              <StatusStateCard
                icon={<FileText className="w-7 h-7" aria-hidden="true" />}
                title={filter ? "Không có đơn phù hợp" : "Chưa có đơn xin nghỉ"}
                description={
                  filter
                    ? "Không có đơn nào ở trạng thái đang chọn."
                    : "Tạo đơn xin nghỉ để gửi tới giáo viên chủ nhiệm."
                }
                primaryAction={{
                  label: filter ? "Xóa bộ lọc" : "Tạo đơn nghỉ",
                  onClick: filter ? () => onFilterChange("") : actions.onOpenCreate,
                }}
                className="p-3.5 sm:p-6"
              />
            )}
          </div>
        </>
      )}
    </section>
  );
}
