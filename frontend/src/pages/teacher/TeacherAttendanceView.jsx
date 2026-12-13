import { ClipboardCheck } from "lucide-react";
import UnsavedChangesModal from "../../components/UnsavedChangesModal";
import { ATTENDANCE_OPTIONS } from "../../constants/attendance";
import { EmptyStateScreen, ForbiddenScreen } from "../../components/status";
import AcademicLayout from "../../features/academic/AcademicLayout";
import QueryState from "../../features/academic/QueryState";

const secondary =
  "h-11 px-4 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const primary =
  "h-11 px-5 rounded-lg bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const control =
  "h-11 px-3 rounded-lg bg-surface border border-border-strong text-body-md text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:opacity-60";

export default function TeacherAttendanceView({
  user,
  classes,
  selected,
  classId,
  date,
  inputDate,
  today,
  validation,
  dateInvalid,
  logoutError,
  onSelectContext,
  onReload,
  onGoHome,
  onSwitchAccount,
  isModalOpen,
  onContinue,
  onDiscard,
  Editor,
  editorProps,
  busy,
}) {
  return (
    <>
      <AcademicLayout
        title="Điểm danh lớp chủ nhiệm"
        description="Ghi nhận tình trạng học sinh theo từng ngày học. Có thể điểm danh bù các ngày trước."
      >
        {!classes.length ? (
          <EmptyStateScreen
            title=""
            description=""
            className="[&>div:first-child]:hidden"
            showFilters={false}
            emptyTitle="Chưa có lớp chủ nhiệm"
            emptyDescription="Chỉ giáo viên chủ nhiệm được điểm danh. Liên hệ nhà trường để kiểm tra phân công."
            primaryActionLabel="Về danh sách lớp"
            onPrimaryAction={onGoHome}
            onReload={onReload}
          />
        ) : (
          <>
            <div className="bg-surface border border-border rounded-xl p-4 md:p-6 flex flex-wrap items-end gap-4">
              <label className="grid gap-2 w-full md:w-auto">
                <span className="text-body-strong">Lớp chủ nhiệm</span>
                <select
                  className={control}
                  value={classId}
                  disabled={busy}
                  onChange={(event) =>
                    onSelectContext("classId", event.target.value)
                  }
                >
                  {!selected && (
                    <option value={classId}>Lớp ngoài phạm vi chủ nhiệm</option>
                  )}
                  {classes.map((item) => (
                    <option key={item.classId} value={item.classId}>
                      {item.className}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 w-full md:w-auto">
                <span className="text-body-strong">Ngày điểm danh</span>
                <input
                  className={control}
                  type="date"
                  max={today}
                  value={inputDate}
                  disabled={busy}
                  aria-invalid={Boolean(validation)}
                  aria-describedby={
                    validation ? "attendance-date-error" : undefined
                  }
                  onChange={(event) =>
                    onSelectContext("date", event.target.value)
                  }
                />
              </label>
              <p className="text-body-md text-text-secondary">
                Thứ Hai–thứ Sáu, không chọn ngày tương lai.
              </p>
            </div>
            {validation && (
              <p
                id="attendance-date-error"
                role="alert"
                className="bg-danger-soft border border-danger/30 text-on-danger-soft rounded-md px-4 py-3 text-body-md"
              >
                {validation}
                {' '}Dữ liệu bên dưới vẫn thuộc ngày {date.split('-').reverse().join('/')}.
              </p>
            )}
            {!selected ? (
              <ForbiddenScreen
                userRole="Giáo viên"
                userName={user?.fullName || ""}
                targetArea="Điểm danh lớp chủ nhiệm"
                onGoHome={onGoHome}
                onSwitchAccount={onSwitchAccount}
              />
            ) : (
              !dateInvalid && (
                <Editor key={`${classId}:${date}`} {...editorProps} />
              )
            )}
          </>
        )}
        {logoutError && (
          <p role="alert" className="text-body-md text-on-danger-soft">
            {logoutError}
          </p>
        )}
      </AcademicLayout>
      <UnsavedChangesModal
        isOpen={isModalOpen}
        onContinue={onContinue}
        onDiscard={onDiscard}
      />
    </>
  );
}

export function AttendanceEditorView(props) {
  if (props.query)
    return (
      <QueryState {...props.query} onAccessLost={props.onAccessLost}>
        {props.query.data && (
          <props.Editor
            key={props.query.key}
            {...props.editorProps}
            data={props.query.data}
          />
        )}
      </QueryState>
    );
  const {
    data,
    baseline,
    drafts,
    pending,
    busy,
    recordDate,
    invalidDateFilter,
    error,
    message,
    needsReconcile,
    onEdit,
    onFillUnrecorded,
    onDiscard,
    onSave,
    onReconcile,
    onAccessLost,
  } = props;
  if (
    error &&
    (error.status === 403 ||
      error.status === 404 ||
      ["FORBIDDEN", "NOT_FOUND"].includes(error.code))
  )
    return <QueryState error={error} onAccessLost={onAccessLost} />;
  if (!data.students.length)
    return (
      <EmptyStateScreen
        title=""
        description=""
        className="[&>div:first-child]:hidden"
        showFilters={false}
        emptyTitle="Lớp chưa có học sinh"
        emptyDescription="Chưa thể ghi điểm danh khi chưa có danh sách học sinh."
        primaryActionLabel="Tải lại phân công"
        onPrimaryAction={onAccessLost}
        onReload={onAccessLost}
      />
    );
  return (
    <div
      className="bg-surface border border-border rounded-xl p-4 md:p-6 flex flex-col gap-4"
      aria-busy={busy}
    >
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-headline-md font-semibold flex items-center gap-2">
            <ClipboardCheck size={24} aria-hidden="true" />
            Danh sách điểm danh
          </h2>
          <p className="text-body-md text-text-secondary">
            {data.students.length} học sinh · {pending} thay đổi chưa lưu
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className={secondary}
            disabled={busy || needsReconcile}
            onClick={onFillUnrecorded}
          >
            Đánh dấu ô trống có mặt
          </button>
          <button
            className={secondary}
            disabled={busy || !pending}
            onClick={onDiscard}
          >
            Hủy thay đổi
          </button>
          <button
            className={primary}
            disabled={busy || !pending || needsReconcile || invalidDateFilter}
            onClick={onSave}
          >
            {busy ? "Đang xử lý…" : `Lưu điểm danh (${pending})`}
          </button>
        </div>
      </div>
      {message && (
        <p
          role="status"
          className="bg-info-soft border border-info/30 text-on-info-soft rounded-md px-4 py-3 text-body-md"
        >
          {message}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="bg-danger-soft border border-danger/30 text-on-danger-soft rounded-md px-4 py-3 text-body-md"
        >
          <p>
            {error.message ||
              "Chưa xác nhận được kết quả lưu. Hãy đối chiếu dữ liệu trước khi gửi lại."}
          </p>
          {error.fields?.map((field, i) => (
            <p key={i}>
              {field.field}: {field.message}
            </p>
          ))}
        </div>
      )}
      {needsReconcile && (
        <div className="bg-warning-soft border border-warning/30 rounded-md p-4 flex flex-wrap items-center gap-4">
          <p className="text-body-md text-on-warning-soft">
            Kết quả lưu chưa được xác nhận. Nháp được giữ lại; cần đọc lại đúng
            lớp/ngày trước khi lưu tiếp.
          </p>
          <button className={secondary} disabled={busy} onClick={onReconcile}>
            Đối chiếu dữ liệu
          </button>
        </div>
      )}
      <div
        className="overflow-x-auto border border-border rounded-lg"
        role="region"
        aria-label="Bảng điểm danh"
        tabIndex={0}
      >
        <table className="w-full min-w-[456px] table-fixed border-separate border-spacing-0 text-left">
          <caption className="text-left p-3 text-body-md text-text-secondary">Ngày đang xem: {recordDate.split('-').reverse().join('/')}</caption>
          <colgroup><col className="w-32"/><col className="w-36"/><col/></colgroup>
          <thead className="bg-background">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 bg-background p-3 border-b border-border text-body-strong"
              >
                Học sinh
              </th>
              <th
                scope="col"
                className="p-3 border-b border-border text-body-strong"
              >
                Mã học sinh
              </th>
              <th
                scope="col"
                className="p-3 border-b border-border text-body-strong"
              >
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody>
            {data.students.map((student) => {
              const id = String(student.id);
              const changed = Object.hasOwn(drafts, id);
              return (
                <tr
                  key={id}
                  className={changed ? "bg-warning-soft" : "bg-surface"}
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-surface w-32 max-w-32 break-words p-3 border-b border-border text-body-strong"
                  >
                    {student.fullName}
                  </th>
                  <td className="p-3 border-b border-border text-body-md">
                    {student.studentCode}
                  </td>
                  <td className="p-3 border-b border-border text-body-md">
                    <select
                      className={`${control} w-40`}
                      aria-label={`Điểm danh ${student.fullName}`}
                      value={changed ? drafts[id] : baseline[id] || ""}
                      disabled={busy || needsReconcile}
                      onChange={(event) => onEdit(id, event.target.value)}
                    >
                      <option value="">Chưa ghi nhận</option>
                      {ATTENDANCE_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-body-md text-text-secondary">
        Ô “Chưa ghi nhận” không tự động được tính là có mặt. Chỉ lưu các học
        sinh đã thay đổi trạng thái.
      </p>
    </div>
  );
}
