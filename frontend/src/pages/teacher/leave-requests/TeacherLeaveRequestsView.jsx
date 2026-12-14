import { useMemo } from "react";

function formatDate(value) {
  if (!value) return "—";

  const parts = String(value).split("-");
  if (parts.length !== 3) return value;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getStatusInfo(status) {
  switch (status) {
    case "PENDING":
      return {
        label: "Chờ duyệt",
        className: "bg-amber-100 text-amber-700",
      };
    case "APPROVED":
      return {
        label: "Đã duyệt",
        className: "bg-green-100 text-green-700",
      };
    case "REJECTED":
      return {
        label: "Đã từ chối",
        className: "bg-red-100 text-red-700",
      };
    default:
      return {
        label: "Không xác định",
        className: "bg-gray-100 text-gray-600",
      };
  }
}

function LeaveRequestCard({ request, processing, onOpenConfirm }) {
  const statusInfo = getStatusInfo(request.status);

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">
            {request.studentName || "Học sinh"}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Mã học sinh: {request.studentId || "—"}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${statusInfo.className}`}
        >
          {statusInfo.label}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs text-gray-500">Từ ngày</p>
          <p className="mt-1 text-sm font-medium text-gray-800">
            {formatDate(request.fromDate)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Đến ngày</p>
          <p className="mt-1 text-sm font-medium text-gray-800">
            {formatDate(request.toDate)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs text-gray-500">Lý do xin nghỉ</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
          {request.reason || "Không có lý do"}
        </p>
      </div>

      {request.status === "PENDING" && (
        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
          <button
            type="button"
            disabled={processing}
            onClick={() => onOpenConfirm(request, "REJECTED")}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Từ chối
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={() => onOpenConfirm(request, "APPROVED")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Duyệt
          </button>
        </div>
      )}

      {processing && (
        <p className="mt-3 text-right text-xs text-blue-600">Đang xử lý...</p>
      )}
    </article>
  );
}

function ConfirmDialog({ confirmAction, processing, onClose, onConfirm }) {
  if (!confirmAction) return null;

  const isApprove = confirmAction.status === "APPROVED";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-confirm-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2
          id="leave-confirm-title"
          className="text-lg font-semibold text-gray-900"
        >
          {isApprove ? "Xác nhận duyệt đơn" : "Xác nhận từ chối đơn"}
        </h2>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          {isApprove
            ? `Bạn có chắc chắn muốn duyệt đơn xin nghỉ của ${confirmAction.request.studentName || "học sinh này"}?`
            : `Bạn có chắc chắn muốn từ chối đơn xin nghỉ của ${confirmAction.request.studentName || "học sinh này"}?`}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isApprove
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {processing
              ? "Đang xử lý..."
              : isApprove
                ? "Xác nhận duyệt"
                : "Xác nhận từ chối"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TeacherLeaveRequestsView({
  userName,
  availableClasses,
  selectedClass,
  activeClassId,
  filter,
  filterOptions,
  leaveRequests,
  isInitialLoading,
  isRefetching,
  processingId,
  confirmAction,
  pageError,
  successMessage,
  onSelectClass,
  onChangeFilter,
  onOpenConfirm,
  onCloseConfirm,
  onConfirmAction,
  onReload,
  onGoHome,
  onSwitchAccount,
}) {
  const pendingCount = useMemo(
    () => leaveRequests.filter((item) => item.status === "PENDING").length,
    [leaveRequests],
  );

  const isProcessing = processingId !== null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
      {/* ===== LEAVE: START ===== */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý đơn xin nghỉ
          </h1>
          <p className="mt-1 text-sm text-gray-500">Xin chào, {userName}</p>
        </div>

        <div className="flex gap-2">
          {onSwitchAccount && (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Đổi tài khoản
            </button>
          )}

          <button
            type="button"
            onClick={onGoHome}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Về trang lớp học
          </button>
        </div>
      </header>

      {availableClasses.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-4">
          <label
            htmlFor="leave-class-select"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Lớp chủ nhiệm
          </label>

          <select
            id="leave-class-select"
            value={String(activeClassId)}
            onChange={(event) => onSelectClass(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-sm"
          >
            {availableClasses.map((item) => (
              <option key={item.classId} value={String(item.classId)}>
                {item.className}
              </option>
            ))}
          </select>
        </section>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      {pageError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
        >
          <p className="text-sm text-red-700">{pageError.message}</p>

          <div className="flex gap-2">
            {(pageError.kind === "forbidden" ||
              pageError.kind === "not_found") && (
              <button
                type="button"
                onClick={onGoHome}
                className="text-sm font-medium text-red-700 underline"
              >
                Về trang lớp học
              </button>
            )}

            <button
              type="button"
              onClick={onReload}
              className="text-sm font-medium text-red-700 underline"
            >
              Tải lại
            </button>
          </div>
        </div>
      )}

      {!isInitialLoading && availableClasses.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <h2 className="font-semibold text-gray-800">
            Bạn chưa được phân công chủ nhiệm lớp nào
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Chức năng quản lý đơn xin nghỉ chỉ dành cho giáo viên chủ nhiệm.
          </p>
        </div>
      )}

      {availableClasses.length > 0 && (
        <>
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-gray-900">
                Danh sách đơn xin nghỉ
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {pendingCount} đơn đang chờ duyệt trong danh sách hiện tại
              </p>
            </div>

            {isRefetching && (
              <span className="text-xs text-blue-600">Đang cập nhật...</span>
            )}
          </section>

          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChangeFilter(option.value)}
                aria-pressed={filter === option.value}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filter === option.value
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {isInitialLoading ? (
            <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500">
              Đang tải danh sách đơn xin nghỉ...
            </div>
          ) : leaveRequests.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
              <p className="font-medium text-gray-700">
                Không có đơn xin nghỉ nào
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Thử chọn bộ lọc khác hoặc tải lại danh sách.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {leaveRequests.map((request) => (
                <LeaveRequestCard
                  key={request.id}
                  request={request}
                  processing={String(processingId) === String(request.id)}
                  onOpenConfirm={onOpenConfirm}
                />
              ))}
            </div>
          )}
        </>
      )}
      {/* ===== LEAVE: END ===== */}

      <ConfirmDialog
        confirmAction={confirmAction}
        processing={isProcessing}
        onClose={onCloseConfirm}
        onConfirm={onConfirmAction}
      />
    </div>
  );
}
