import { FileText } from "lucide-react";
import SearchableSelect from "../../../components/SearchableSelect";
import { LoadingStateScreen, StatusStateCard } from "../../../components/status";
import ParentLeaveRequestModal from "./ParentLeaveRequestModal";
import ParentLeaveRequestsPanel from "./ParentLeaveRequestsPanel";

export default function ParentLeaveRequestsView({
  selectedStudent,
  studentOptions,
  initials,
  userName,
  filter,
  data,
  actions,
  successMessage,
  onStudentChange,
  onFilterChange,
  onGoHome,
  onSwitchAccount,
}) {
  const busy = data.isInitialLoading || data.isRefetching || Boolean(actions.modal?.pending);
  const error = actions.accessError || data.error;
  const hideTable = Boolean(error && !(error.kind === "network" && data.items.length > 0));

  if (data.isInitialLoading) {
    return (
      <LoadingStateScreen
        title="Đơn xin nghỉ"
        description="Đang tải danh sách đơn xin nghỉ..."
        showFilters={false}
        showKpis={false}
        showTable={false}
      />
    );
  }

  return (
    <section className="min-w-0 w-full flex flex-col gap-4 sm:gap-6 font-body text-text-primary">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">Đơn xin nghỉ</h1>
        <p className="text-body-md text-text-secondary">
          Tạo và theo dõi đơn xin nghỉ cho học sinh đang chọn.
        </p>
      </div>

      {!selectedStudent ? (
        <StatusStateCard
          icon={<FileText className="w-7 h-7" />}
          title="Chưa có học sinh liên kết"
          description="Liên hệ nhà trường để liên kết hồ sơ học sinh trước khi tạo đơn xin nghỉ."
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
                  <h2 className="text-title-md break-words">{selectedStudent.fullName}</h2>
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
                disabled={busy}
                placeholder="Chọn học sinh"
              />
            </label>
          </div>

          <ParentLeaveRequestsPanel
            busy={busy}
            filter={filter}
            error={error}
            hideTable={hideTable}
            data={data}
            actions={actions}
            successMessage={successMessage}
            onFilterChange={onFilterChange}
            onGoHome={onGoHome}
            onSwitchAccount={onSwitchAccount}
            userName={userName}
          />
        </>
      )}

      {actions.modal && !hideTable && (
        <ParentLeaveRequestModal
          modal={actions.modal}
          student={selectedStudent}
          onClose={actions.onCloseModal}
          onChange={actions.onFieldChange}
          onBlur={actions.onFieldBlur}
          onSubmit={actions.onSubmitModal}
          onCheckResult={actions.onCheckResult}
        />
      )}
    </section>
  );
}
