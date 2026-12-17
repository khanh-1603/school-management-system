export default function ParentAttendanceTable({ rows }) {
  return (
    <div
      role="region"
      aria-label="Bảng lịch sử điểm danh"
      tabIndex={0}
      className="min-w-0 w-full max-h-96 overflow-auto rounded border border-border-strong focus-visible:outline-2 focus-visible:outline-primary-navy"
    >
      <table className="w-full min-w-[720px] text-left border-collapse text-body-md">
        <caption className="sr-only">Lịch sử điểm danh</caption>
        <thead className="sticky top-0 z-20 bg-soft-blue">
          <tr>
            {["Ngày điểm danh", "Trạng thái", "Người ghi nhận", "Ghi chú"].map((label, index) => (
              <th
                key={label}
                scope="col"
                className={`px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong whitespace-nowrap border-b border-border-strong bg-soft-blue ${index === 0 ? "md:sticky md:left-0 md:z-30" : ""}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((item) => (
            <tr key={item.date} className="group hover:bg-background">
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-md tabular-nums whitespace-nowrap bg-surface group-hover:bg-background md:sticky md:left-0 md:z-10">
                {item.dateLabel}
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                <span
                  className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-body-strong ${item.statusStyle}`}
                >
                  {item.statusLabel}
                </span>
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong text-text-secondary">—</td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-md text-text-secondary">—</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
