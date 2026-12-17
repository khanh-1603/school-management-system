import { AlertCircle, ClipboardList, RefreshCw, Search } from "lucide-react";
import SearchableSelect from "../../../components/SearchableSelect";
import { LoadingStateScreen, StatusStateCard } from "../../../components/status";
import { ATTENDANCE_OPTIONS, FILTER_CONTROL, SECONDARY_BUTTON } from "./attendanceHelpers";
import ParentAttendanceState from "./ParentAttendanceState";
import ParentAttendanceTable from "./ParentAttendanceTable";

export default function ParentAttendanceView({
  selectedStudent,
  studentOptions,
  initials,
  userName,
  query,
  status,
  rows,
  hasRecords,
  hasFilters,
  error,
  isInitialLoading,
  isRefetching,
  onStudentChange,
  onSearchInput,
  onStatusChange,
  onResetFilters,
  onRetry,
  onGoHome,
  onSwitchAccount,
}) {
  if (isInitialLoading) {
    return (
      <LoadingStateScreen
        title="Lịch sử điểm danh"
        description="Đang tải lịch sử điểm danh của học sinh..."
        showFilters={false}
        showKpis={false}
        showTable={false}
      />
    );
  }
  const hideTable = Boolean(error && !(error.kind === "network" && hasRecords));
  const statusProps = {
    error: hideTable ? error : null,
    hasFilters,
    userName,
    onRetry,
    onResetFilters,
    onGoHome,
    onSwitchAccount,
  };

  return (
    <section className="min-w-0 w-full flex flex-col gap-4 sm:gap-6 font-body text-text-primary">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">Lịch sử điểm danh</h1>
        <p className="text-body-md text-text-secondary">
          Theo dõi trạng thái chuyên cần theo từng ngày. Kéo xuống để xem toàn bộ lịch sử.
        </p>
      </div>

      {!selectedStudent ? (
        <StatusStateCard
          icon={<ClipboardList className="w-7 h-7" aria-hidden="true" />}
          title="Chưa có học sinh liên kết"
          description="Liên hệ nhà trường để liên kết hồ sơ học sinh trước khi xem lịch sử điểm danh."
          primaryAction={{ label: "Về danh sách học sinh", onClick: onGoHome }}
          className="p-3.5 sm:p-6"
        />
      ) : (
        <>
          <div className="min-w-0 bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                aria-hidden="true"
                className="w-11 h-11 shrink-0 rounded-full bg-soft-blue text-on-soft-blue flex items-center justify-center text-title-md"
              >
                {initials}
              </div>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-headline-md break-words">{selectedStudent.fullName}</h2>
                  <span className="rounded-full px-2.5 py-1 bg-soft-blue text-on-soft-blue text-label-sm whitespace-nowrap">
                    Đang theo dõi
                  </span>
                </div>
                <p className="text-body-md tabular-nums break-words">
                  {[selectedStudent.studentCode, selectedStudent.className, selectedStudent.classCode]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
            <label className="min-w-0 w-full md:flex-1 md:max-w-xs flex flex-col gap-1.5">
              <span className="text-body-strong">Học sinh đang xem</span>
              <SearchableSelect
                options={studentOptions}
                value={selectedStudent.id}
                onChange={onStudentChange}
                disabled={isRefetching}
                placeholder="Chọn học sinh"
              />
            </label>
          </div>

          <section className="min-w-0 bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="min-w-0 flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="parent-attendance-search" className="text-body-strong">
                  Tìm kiếm từ khóa
                </label>
                <div className="relative min-w-0">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="parent-attendance-search"
                    type="search"
                    value={query}
                    onChange={(event) => onSearchInput(event.target.value)}
                    disabled={isRefetching}
                    placeholder="Tìm theo ngày, thứ hoặc trạng thái..."
                    className={`${FILTER_CONTROL} pl-10 pr-3`}
                  />
                </div>
              </div>
              <div className="min-w-0 flex flex-col gap-1.5">
                <label htmlFor="parent-attendance-status" className="text-body-strong">
                  Trạng thái
                </label>
                <select
                  id="parent-attendance-status"
                  value={status}
                  onChange={(event) => onStatusChange(event.target.value)}
                  disabled={isRefetching}
                  className={`${FILTER_CONTROL} px-3 truncate whitespace-nowrap overflow-hidden`}
                >
                  {ATTENDANCE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {isRefetching && (
              <p role="status" className="inline-flex items-center gap-2 text-body-md text-text-secondary">
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                Đang cập nhật lịch sử...
              </p>
            )}
            {error && !hideTable && (
              <div
                role="alert"
                className="rounded border border-danger/30 bg-danger-soft text-on-danger-soft p-3 flex flex-wrap items-center gap-2 text-body-md"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="flex-1">Chưa cập nhật được lịch sử. Đang hiển thị dữ liệu từ lần tải trước.</p>
                <button type="button" onClick={onRetry} disabled={isRefetching} className={SECONDARY_BUTTON}>
                  Thử lại
                </button>
              </div>
            )}
            <div
              className={`min-w-0 ${isRefetching ? "opacity-60" : ""}`}
              aria-busy={isRefetching}
              inert={isRefetching || undefined}
            >
              {hideTable || rows.length === 0 ? (
                <ParentAttendanceState {...statusProps} />
              ) : (
                <ParentAttendanceTable rows={rows} />
              )}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
