import { RefreshCw } from 'lucide-react';

const DEFAULT_COLUMNS = ['Môn học', 'TX1', 'TX2', 'Giữa kỳ', 'Cuối kỳ', 'Tổng kết'];
const SUBJECT_SKELETON_WIDTHS = ['w-44', 'w-36', 'w-48', 'w-40'];

/**
 * S-LOADING · Đang tải dữ liệu
 * Hỗ trợ tái sử dụng cho bảng điểm hoặc các màn hình danh sách có bộ lọc + KPI + bảng.
 */
export function LoadingStateScreen({
  title = 'Kết quả học tập',
  description = 'Đang đồng bộ bảng điểm học kỳ hiện tại...',
  statusLabel = 'Đang tải dữ liệu',
  columns = DEFAULT_COLUMNS,
  rowsCount = 4,
  showFilters = true,
  showKpis = true,
  showTable = true,
  className = '',
}) {
  return (
    <div aria-busy="true" className={`flex flex-col gap-6 w-full ${className}`}>
      {/* Hàng tiêu đề + Pill trạng thái */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-text-primary">{title}</h1>
          <p className="text-body-md text-text-secondary">{description}</p>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-info-soft border border-info/30 text-on-info-soft text-label-sm">
          <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>{statusLabel}</span>
        </div>
      </div>

      {/* Skeleton Bộ lọc */}
      {showFilters && (
        <div className="bg-surface border border-border rounded-md p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1].map((idx) => (
              <div key={idx} className="flex flex-col gap-2">
                <div className="h-4 w-24 rounded bg-border animate-pulse" />
                <div className="h-control-height w-full rounded bg-background border border-border animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skeleton KPI tóm tắt */}
      {showKpis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-surface border border-border rounded-md p-5 flex flex-col gap-3"
            >
              <div className="h-4 w-24 rounded bg-border animate-pulse" />
              <div className="h-8 w-20 rounded bg-border animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Skeleton Bảng điểm */}
      {showTable && (
        <div className="bg-surface border border-border rounded-md p-6">
          <div className="border border-border-strong rounded overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead className="bg-soft-blue border-b border-border-strong">
                <tr>
                  {columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`px-4 py-3 text-title-md text-text-primary whitespace-nowrap ${
                        idx === 0 ? 'sticky left-0 bg-soft-blue z-10' : ''
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {Array.from({ length: rowsCount }).map((_, rowIdx) => {
                  const subjectWidth =
                    SUBJECT_SKELETON_WIDTHS[rowIdx % SUBJECT_SKELETON_WIDTHS.length];
                  return (
                    <tr key={rowIdx}>
                      {columns.map((col, colIdx) => {
                        const isFirst = colIdx === 0;
                        const isLast = colIdx === columns.length - 1;
                        const barWidth = isFirst
                          ? subjectWidth
                          : isLast
                            ? 'w-12'
                            : 'w-10';

                        return (
                          <td
                            key={col}
                            className={`px-4 py-3.5 ${
                              isFirst ? 'sticky left-0 bg-surface z-10' : ''
                            }`}
                          >
                            <div
                              className={`h-4 rounded bg-border animate-pulse ${barWidth}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
