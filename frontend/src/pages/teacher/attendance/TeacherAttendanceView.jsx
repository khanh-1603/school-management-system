const ATTENDANCE_STATUSES = [
  { value: "PRESENT", label: "Có mặt", shortLabel: "Có mặt" },
  { value: "LATE", label: "Đi muộn", shortLabel: "Đi muộn" },
  { value: "EXCUSED", label: "Nghỉ có phép", shortLabel: "Có phép" },
  { value: "UNEXCUSED", label: "Nghỉ không phép", shortLabel: "Không phép" },
];

const STATUS_STYLES = {
  PRESENT: "border-green-500 bg-green-50 text-green-700",
  LATE: "border-yellow-500 bg-yellow-50 text-yellow-700",
  EXCUSED: "border-blue-500 bg-blue-50 text-blue-700",
  UNEXCUSED: "border-red-500 bg-red-50 text-red-700",
};

function getStatusLabel(status) {
  return (
    ATTENDANCE_STATUSES.find((item) => item.value === status)?.label ||
    "Chưa điểm danh"
  );
}

function getStatusStyle(status) {
  return STATUS_STYLES[status] || "border-gray-300 bg-white text-gray-500";
}

function AttendanceError({ error, onReload, onGoHome }) {
  if (!error) return null;

  const isForbidden = error.kind === "forbidden";
  const isNotFound = error.kind === "not_found";

  return (
    <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
      <div className="font-medium text-red-700">
        {isForbidden
          ? "Bạn không có quyền thực hiện chức năng này."
          : isNotFound
            ? "Không tìm thấy lớp học hoặc dữ liệu điểm danh."
            : error.kind === "validation"
              ? "Dữ liệu chưa hợp lệ."
              : "Không thể xử lý dữ liệu điểm danh."}
      </div>

      <p className="mt-1 text-sm text-red-600">{error.message}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onReload}
          className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
        >
          {isForbidden || isNotFound ? "Tải lại phân công" : "Tải lại dữ liệu"}
        </button>

        {(isForbidden || isNotFound) && (
          <button
            type="button"
            onClick={onGoHome}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Quay lại trang chủ
          </button>
        )}
      </div>
    </div>
  );
}

export default function TeacherAttendanceView({
  userName,
  availableClasses = [],
  selectedClass,
  activeClassId,
  date,
  students = [],
  totalStudentsCount = 0,
  isInitialLoading = false,
  isRefetching = false,
  isSaving = false,
  isDirty = false,
  pageError,
  successMessage,
  onSelectClass,
  onChangeDate,
  onChangeStatus,
  onSelectAllPresent,
  onCancel,
  onSave,
  onReload,
  onGoHome,
}) {
  const presentCount = students.filter(
    (student) => student.status === "PRESENT",
  ).length;

  const lateCount = students.filter(
    (student) => student.status === "LATE",
  ).length;

  const absentCount = students.filter(
    (student) => student.status === "EXCUSED" || student.status === "UNEXCUSED",
  ).length;

  const unmarkedCount = students.filter((student) => !student.status).length;

  if (isInitialLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (availableClasses.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Chưa có lớp chủ nhiệm
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Bạn hiện chưa được phân công làm giáo viên chủ nhiệm lớp nào.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-5 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Điểm danh học sinh</h1>
        <p className="mt-1 text-sm text-gray-500">
          Xin chào {userName}. Quản lý điểm danh lớp chủ nhiệm của bạn.
        </p>
      </div>

      <AttendanceError
        error={pageError}
        onReload={onReload}
        onGoHome={onGoHome}
      />

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="attendance-class"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Lớp chủ nhiệm
            </label>
            <select
              id="attendance-class"
              value={activeClassId}
              onChange={(event) => onSelectClass(event.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            >
              {availableClasses.map((item) => (
                <option key={item.classId} value={item.classId}>
                  {item.className || item.name || item.classId}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="attendance-date"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Ngày điểm danh
            </label>
            <input
              id="attendance-date"
              type="date"
              value={date}
              max={new Intl.DateTimeFormat("en-CA", {
                timeZone: "Asia/Ho_Chi_Minh",
              }).format(new Date())}
              onChange={(event) => onChangeDate(event.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Chỉ điểm danh từ thứ Hai đến thứ Sáu.
            </p>
          </div>
        </div>
      </section>

      {pageError?.kind !== "forbidden" && pageError?.kind !== "not_found" && (
        <>
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-500">Tổng số</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">
                {totalStudentsCount}
              </p>
            </div>

            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm text-green-700">Có mặt</p>
              <p className="mt-1 text-2xl font-bold text-green-700">
                {presentCount}
              </p>
            </div>

            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-sm text-yellow-700">Đi muộn</p>
              <p className="mt-1 text-2xl font-bold text-yellow-700">
                {lateCount}
              </p>
            </div>

            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">Nghỉ học</p>
              <p className="mt-1 text-2xl font-bold text-red-700">
                {absentCount}
              </p>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Danh sách học sinh
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Đã chọn trạng thái cho {totalStudentsCount - unmarkedCount}/
                  {totalStudentsCount} học sinh.
                </p>
              </div>

              <button
                type="button"
                onClick={onSelectAllPresent}
                disabled={isSaving || isRefetching || students.length === 0}
                className="rounded-md border border-green-300 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Tất cả có mặt
              </button>
            </div>

            {isRefetching && (
              <div className="border-b border-blue-100 bg-blue-50 px-5 py-2 text-sm text-blue-700">
                Đang cập nhật dữ liệu...
              </div>
            )}

            {students.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-medium text-gray-700">
                  Chưa có học sinh trong lớp
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Danh sách học sinh hiện chưa có dữ liệu.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-5 py-3 font-medium">STT</th>
                        <th className="px-5 py-3 font-medium">Mã học sinh</th>
                        <th className="px-5 py-3 font-medium">Họ và tên</th>
                        <th className="px-5 py-3 font-medium">Trạng thái</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {students.map((student, index) => (
                        <tr
                          key={student.studentId}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-5 py-4 text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-5 py-4 font-medium text-gray-700">
                            {student.studentCode || "—"}
                          </td>
                          <td className="px-5 py-4 font-medium text-gray-800">
                            {student.fullName}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-col gap-2 w-full sm:w-auto sm:flex-row">
                              {ATTENDANCE_STATUSES.map((status) => {
                                const isSelected =
                                  student.status === status.value;

                                return (
                                  <button
                                    key={status.value}
                                    type="button"
                                    onClick={() =>
                                      onChangeStatus(
                                        student.studentId,
                                        status.value,
                                      )
                                    }
                                    disabled={isSaving || isRefetching}
                                    aria-pressed={isSelected}
                                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                                      isSelected
                                        ? getStatusStyle(status.value)
                                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                    } disabled:cursor-not-allowed disabled:opacity-50`}
                                  >
                                    {status.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                            <p className="mt-2 text-xs text-gray-500">
                              {getStatusLabel(student.status)}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-gray-500">
                    {unmarkedCount > 0
                      ? `Còn ${unmarkedCount} học sinh chưa được điểm danh.`
                      : "Đã chọn trạng thái cho toàn bộ học sinh."}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onCancel}
                      disabled={!isDirty || isSaving}
                      className="w-full sm:w-auto min-h-11 rounded-md border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hủy thay đổi
                    </button>

                    <button
                      type="button"
                      onClick={onSave}
                      disabled={
                        !isDirty ||
                        isSaving ||
                        isRefetching ||
                        unmarkedCount > 0
                      }
                      className="w-full sm:w-auto min-h-11 rounded-md bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSaving ? "Đang lưu..." : "Lưu điểm danh"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
