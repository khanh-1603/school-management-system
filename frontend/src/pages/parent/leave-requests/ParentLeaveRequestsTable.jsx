import {
  formatLeaveRange,
  formatSentDate,
  SECONDARY_BUTTON,
  STATUS_OPTIONS,
  STATUS_STYLES,
} from "./leaveRequestHelpers";

export default function ParentLeaveRequestsTable({ items, disabled, onOpenEdit }) {
  return (
    <div className="min-w-0 w-full overflow-x-auto rounded border border-border-strong">
      <table className="w-full min-w-[680px] text-left border-collapse text-body-md">
        <caption className="sr-only">Danh sách đơn xin nghỉ</caption>
        <thead className="bg-soft-blue border-b border-border-strong">
          <tr>
            {["Thời gian nghỉ", "Lý do", "Trạng thái", "Thao tác"].map((label, index) => (
              <th
                key={label}
                scope="col"
                className={`px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong whitespace-nowrap ${index === 0 ? "md:sticky md:left-0 md:z-10 bg-soft-blue" : ""} ${index === 3 ? "text-center" : ""}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 md:sticky md:left-0 md:z-10 bg-surface whitespace-nowrap">
                <p className="text-body-strong tabular-nums">
                  {formatLeaveRange(item.fromDate, item.toDate)}
                </p>
                <p className="text-body-md text-text-secondary tabular-nums mt-1">
                  Gửi ngày {formatSentDate(item.createdAt)}
                </p>
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 min-w-48 max-w-md whitespace-pre-wrap break-words">
                {item.reason}
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                <span
                  className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-body-strong ${STATUS_STYLES[item.status] || "bg-background text-text-secondary border-border"}`}
                >
                  {STATUS_OPTIONS.find((option) => option.value === item.status)?.label || "Không xác định"}
                </span>
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-center whitespace-nowrap">
                {item.status === "PENDING" ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onOpenEdit(item)}
                    className={SECONDARY_BUTTON}
                  >
                    Xem / Sửa
                  </button>
                ) : (
                  <span className="text-body-md text-text-secondary">Đã khóa sửa</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
