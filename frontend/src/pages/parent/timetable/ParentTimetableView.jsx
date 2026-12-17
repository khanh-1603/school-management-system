import { AlertCircle, CalendarDays, RefreshCw } from "lucide-react";
import SearchableSelect from "../../../components/SearchableSelect";
import { LoadingStateScreen, StatusStateCard } from "../../../components/status";
import { TERMS, TERM_LABELS } from "../../../constants/academicConstants";
import { FILTER_CONTROL, SECONDARY_BUTTON } from "./timetableHelpers";
import ParentTimetableState from "./ParentTimetableState";
import ParentTimetableTable from "./ParentTimetableTable";

export default function ParentTimetableView({
  selectedStudent,
  studentOptions,
  initials,
  userName,
  filters,
  data,
  slots,
  onStudentChange,
  onYearChange,
  onTermChange,
  onGoHome,
  onSwitchAccount,
}) {
  if (data.isInitialLoading)
    return (
      <LoadingStateScreen
        title="Thời khóa biểu"
        description="Đang tải thời khóa biểu của học sinh..."
        showFilters={false}
        showKpis={false}
        showTable={false}
      />
    );
  const hideTable = Boolean(data.error && !(data.error.kind === "network" && data.items.length > 0));
  return (
    <section className="min-w-0 w-full flex flex-col gap-4 sm:gap-6 font-body text-text-primary">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">Thời khóa biểu</h1>
        <p className="text-body-md text-text-secondary">
          Lịch cố định theo tiết và thứ trong học kỳ. Kéo ngang hoặc dọc để xem toàn bộ lịch học.
        </p>
      </div>
      {!selectedStudent ? (
        <StatusStateCard
          icon={<CalendarDays className="w-7 h-7" aria-hidden="true" />}
          title="Chưa có học sinh liên kết"
          description="Liên hệ nhà trường để liên kết hồ sơ học sinh trước khi xem thời khóa biểu."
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
                disabled={data.isRefetching}
                placeholder="Chọn học sinh"
              />
            </label>
          </div>

          <section className="min-w-0 bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5">
            <div className="grid grid-cols-2 gap-4 lg:max-w-lg">
              <div className="min-w-0 flex flex-col gap-1.5">
                <label htmlFor="parent-timetable-year" className="text-body-strong">
                  Năm học
                </label>
                <select
                  id="parent-timetable-year"
                  value={filters.schoolYear}
                  onChange={(event) => onYearChange(event.target.value)}
                  disabled={data.isRefetching || data.years.length === 0}
                  className={FILTER_CONTROL}
                >
                  {data.years.length === 0 && <option value="">Chưa có năm học</option>}
                  {data.years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 flex flex-col gap-1.5">
                <label htmlFor="parent-timetable-term" className="text-body-strong">
                  Học kỳ
                </label>
                <select
                  id="parent-timetable-term"
                  value={filters.term}
                  onChange={(event) => onTermChange(event.target.value)}
                  disabled={data.isRefetching || !filters.term}
                  className={FILTER_CONTROL}
                >
                  {!filters.term && <option value="">Chưa có học kỳ</option>}
                  {TERMS.map((term) => (
                    <option key={term} value={term}>
                      {TERM_LABELS[term]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {data.isRefetching && (
              <p role="status" className="inline-flex items-center gap-2 text-body-md text-text-secondary">
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                Đang cập nhật thời khóa biểu...
              </p>
            )}
            {data.error && !hideTable && (
              <div
                role="alert"
                className="rounded border border-danger/30 bg-danger-soft text-on-danger-soft p-3 flex flex-wrap items-center gap-2 text-body-md"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="flex-1">
                  Chưa cập nhật được thời khóa biểu. Đang hiển thị dữ liệu từ lần tải trước.
                </p>
                <button
                  type="button"
                  onClick={data.onReload}
                  disabled={data.isRefetching}
                  className={SECONDARY_BUTTON}
                >
                  Thử lại
                </button>
              </div>
            )}
            <div
              className={`min-w-0 ${data.isRefetching ? "opacity-60" : ""}`}
              aria-busy={data.isRefetching}
              inert={data.isRefetching || undefined}
            >
              {hideTable || data.items.length === 0 ? (
                <ParentTimetableState
                  error={hideTable ? data.error : null}
                  userName={userName}
                  onRetry={data.onReload}
                  onGoHome={onGoHome}
                  onSwitchAccount={onSwitchAccount}
                />
              ) : (
                <ParentTimetableTable slots={slots} />
              )}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
