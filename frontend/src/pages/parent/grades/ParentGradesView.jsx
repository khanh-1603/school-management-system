import { AlertCircle, GraduationCap, RefreshCw } from "lucide-react";
import SearchableSelect from "../../../components/SearchableSelect";
import { LoadingStateScreen, StatusStateCard } from "../../../components/status";
import { SECONDARY_BUTTON } from "./gradeHelpers";
import ParentGradesFilters from "./ParentGradesFilters";
import ParentGradesState from "./ParentGradesState";
import ParentGradesTable from "./ParentGradesTable";

export default function ParentGradesView({
  selectedStudent,
  studentOptions,
  initials,
  userName,
  filters,
  data,
  rows,
  subjectOptions,
  subjectId,
  onStudentChange,
  onYearChange,
  onTermChange,
  onSubjectChange,
  onGoHome,
  onSwitchAccount,
}) {
  if (data.isInitialLoading)
    return (
      <LoadingStateScreen
        title="Kết quả học tập"
        description="Đang tải bảng điểm của học sinh..."
        showFilters={false}
        showKpis={false}
        showTable={false}
      />
    );
  const hideTable = Boolean(data.error && !(data.error.kind === "network" && data.items.length > 0));
  return (
    <section className="min-w-0 w-full flex flex-col gap-4 sm:gap-6 font-body text-text-primary">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">Kết quả học tập</h1>
        <p className="text-body-md text-text-secondary">
          Điểm theo môn học và học kỳ. Ô chưa có điểm hiển thị dấu —.
        </p>
      </div>
      {!selectedStudent ? (
        <StatusStateCard
          icon={<GraduationCap className="w-7 h-7" aria-hidden="true" />}
          title="Chưa có học sinh liên kết"
          description="Liên hệ nhà trường để liên kết hồ sơ học sinh trước khi xem kết quả học tập."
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
            <ParentGradesFilters
              filters={filters}
              years={data.years}
              subjectOptions={subjectOptions}
              subjectId={subjectId}
              disabled={data.isRefetching}
              onYearChange={onYearChange}
              onTermChange={onTermChange}
              onSubjectChange={onSubjectChange}
            />
            {data.isRefetching && (
              <p role="status" className="inline-flex items-center gap-2 text-body-md text-text-secondary">
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                Đang cập nhật bảng điểm...
              </p>
            )}
            {data.error && !hideTable && (
              <div
                role="alert"
                className="rounded border border-danger/30 bg-danger-soft text-on-danger-soft p-3 flex flex-wrap items-center gap-2 text-body-md"
              >
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="flex-1">
                  Chưa cập nhật được bảng điểm. Đang hiển thị dữ liệu từ lần tải trước.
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
              {hideTable || rows.length === 0 ? (
                <ParentGradesState
                  error={hideTable ? data.error : null}
                  userName={userName}
                  onRetry={data.onReload}
                  onGoHome={onGoHome}
                  onSwitchAccount={onSwitchAccount}
                />
              ) : (
                <ParentGradesTable rows={rows} />
              )}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
