import { useEffect } from 'react';
import { History, X } from 'lucide-react';
import { EmptyStateScreen } from '../../../components/status';
import { formatUtcToVietnamDateTime } from '../../../utils/dateTime';
import { extractAuditDiff, getAuditActorDisplay } from '../../../utils/auditLogHelpers';

const AUDIT_TABLE_COLUMNS = [
  'Người thực hiện',
  'Hành động',
  'Đối tượng',
  'ID đối tượng',
  'Thời điểm',
  'Thao tác',
];

const SECONDARY_BUTTON_CLASS =
  'h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer';

const PRIMARY_BUTTON_CLASS =
  'h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer';

/**
 * Danh sách lựa chọn bộ lọc Hành động khớp với giá trị Backend lưu trong `audit_logs.action`.
 *
 * @type {Array<{ value: string, label: string }>}
 */
const ACTION_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả hành động' },
  { value: 'CREATE', label: 'Tạo mới (CREATE)' },
  { value: 'UPDATE', label: 'Cập nhật (UPDATE)' },
  { value: 'DELETE', label: 'Xóa / Gỡ (DELETE)' },
];

/**
 * Danh sách lựa chọn bộ lọc Đối tượng khớp với tên bảng `audit_logs.entity_type` từ Backend.
 *
 * @type {Array<{ value: string, label: string }>}
 */
const ENTITY_TYPE_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả đối tượng' },
  { value: 'users', label: 'Tài khoản (users)' },
  { value: 'classes', label: 'Lớp học (classes)' },
  { value: 'students', label: 'Học sinh (students)' },
  { value: 'parent_students', label: 'Liên kết phụ huynh (parent_students)' },
  { value: 'teaching_assignments', label: 'Phân công giảng dạy (teaching_assignments)' },
  { value: 'grades', label: 'Điểm số (grades)' },
  { value: 'attendances', label: 'Điểm danh (attendances)' },
  { value: 'announcements', label: 'Thông báo lớp (announcements)' },
  { value: 'leave_requests', label: 'Đơn xin nghỉ (leave_requests)' },
];

export default function AdminAuditLogsView({
  draftFilters,
  hasActiveFilters = false,
  filterValidationError = '',
  items = [],
  isRefetching = false,
  selectedLog = null,
  onChangeDraftFilter,
  onApplyFilters,
  onResetFilters,
  onReload,
  onOpenDetail,
  onCloseDetail,
}) {
  useEffect(() => {
    if (!selectedLog) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCloseDetail?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLog, onCloseDetail]);

  const diffData = extractAuditDiff(selectedLog);
  const selectedActor = getAuditActorDisplay(selectedLog);
  const selectedEntityId =
    selectedLog && selectedLog.entityId != null && selectedLog.entityId !== ''
      ? String(selectedLog.entityId)
      : '—';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-text-primary">Nhật ký hệ thống</h1>
        <p className="font-body text-body-md text-text-secondary">
          Theo dõi lịch sử thay đổi dữ liệu và thao tác quản trị.
        </p>
      </div>

      {/* Thanh bộ lọc nhật ký */}
      <section
        aria-label="Bộ lọc nhật ký hệ thống"
        className="bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4"
      >
        <form
          onSubmit={onApplyFilters}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-text-secondary">Hành động</span>
            <select
              value={draftFilters.action}
              onChange={(event) => onChangeDraftFilter?.('action', event.target.value)}
              className="h-control-height px-3.5 rounded border border-border-strong bg-surface font-body text-body-md text-text-primary truncate whitespace-nowrap overflow-hidden focus:border-2 focus:border-primary-navy focus:ring-0 outline-none transition-colors duration-state-change cursor-pointer"
            >
              {ACTION_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-text-secondary">Đối tượng</span>
            <select
              value={draftFilters.entityType}
              onChange={(event) => onChangeDraftFilter?.('entityType', event.target.value)}
              className="h-control-height px-3.5 rounded border border-border-strong bg-surface font-body text-body-md text-text-primary truncate whitespace-nowrap overflow-hidden focus:border-2 focus:border-primary-navy focus:ring-0 outline-none transition-colors duration-state-change cursor-pointer"
            >
              {ENTITY_TYPE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-text-secondary">Từ ngày</span>
            <input
              type="date"
              value={draftFilters.from}
              onChange={(event) => onChangeDraftFilter?.('from', event.target.value)}
              className="h-control-height px-3.5 rounded border border-border-strong bg-surface font-body text-body-md tabular-nums text-text-primary focus:border-2 focus:border-primary-navy focus:ring-0 outline-none transition-colors duration-state-change"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-text-secondary">Đến ngày</span>
            <input
              type="date"
              value={draftFilters.to}
              onChange={(event) => onChangeDraftFilter?.('to', event.target.value)}
              className="h-control-height px-3.5 rounded border border-border-strong bg-surface font-body text-body-md tabular-nums text-text-primary focus:border-2 focus:border-primary-navy focus:ring-0 outline-none transition-colors duration-state-change"
            />
          </label>

          <div className="md:col-span-2 xl:col-span-4 pt-1 flex items-center justify-between gap-3 flex-wrap">
            {filterValidationError ? (
              <span role="alert" className="font-label text-body-md text-danger-strong">
                {filterValidationError}
              </span>
            ) : (
              <span className="font-label text-body-md text-text-secondary">
                Hiển thị {items.length} bản ghi gần nhất
              </span>
            )}

            <div className="flex items-center gap-3 flex-wrap ml-auto">
              <button
                type="button"
                disabled={isRefetching}
                onClick={onReload}
                className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-50`}
              >
                Tải lại
              </button>
              <button
                type="button"
                disabled={isRefetching}
                onClick={onResetFilters}
                className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-50`}
              >
                Xóa lọc
              </button>
              <button
                type="submit"
                disabled={isRefetching}
                className={`${PRIMARY_BUTTON_CLASS} disabled:opacity-50`}
              >
                Áp dụng lọc
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Bảng dữ liệu nhật ký hoặc trạng thái trống */}
      <div
        className={`transition-opacity duration-state-change ${isRefetching ? 'opacity-60 pointer-events-none' : ''
          }`}
      >
        {items.length === 0 ? (
          <EmptyStateScreen
            title="Danh sách nhật ký hệ thống"
            description="Không tìm thấy bản ghi nhật ký phù hợp với điều kiện hiện tại."
            showFilters={false}
            emptyTitle="Chưa có bản ghi nhật ký"
            emptyDescription={
              hasActiveFilters
                ? 'Không có bản ghi nào khớp với bộ lọc đã chọn. Hãy thử xóa lọc để xem toàn bộ nhật ký.'
                : 'Hệ thống chưa ghi nhận hoạt động kiểm toán nào.'
            }
            primaryActionLabel={hasActiveFilters ? 'Xóa lọc' : 'Tải lại'}
            secondaryActionLabel="Tải lại"
            onPrimaryAction={hasActiveFilters ? onResetFilters : onReload}
            onReload={onReload}
          />
        ) : (
          <section
            aria-label="Bảng nhật ký hệ thống"
            className="bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-5"
          >
            <div className="border border-border-strong rounded-md overflow-x-auto bg-surface">
              <table className="w-full text-left border-collapse">
                <thead className="bg-soft-blue border-b border-border-strong">
                  <tr>
                    {AUDIT_TABLE_COLUMNS.map((col, idx) => (
                      <th
                        key={col}
                        scope="col"
                        className={`${idx === 0 ? 'md:sticky md:left-0 md:z-10 bg-soft-blue ' : ''
                          }px-3 py-2.5 sm:px-5 sm:py-3.5 font-title text-title-md text-text-primary whitespace-nowrap`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((log) => {
                    const actor = getAuditActorDisplay(log);

                    return (
                      <tr
                        key={log.id}
                        className="group hover:bg-soft-blue/30 transition-colors duration-state-change"
                      >
                        <td className="md:sticky md:left-0 md:z-10 bg-surface group-hover:bg-background px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap transition-colors duration-state-change">
                          <div className="flex flex-col">
                            <span className="font-body text-body-strong text-text-primary">
                              {actor.primary}
                            </span>
                            {actor.secondary && (
                              <span className="font-body text-body-md text-text-secondary">
                                {actor.secondary}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap font-body text-body-md text-text-primary">
                          {log.action}
                        </td>

                        <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap font-body text-body-md text-text-primary">
                          {log.entityType || '—'}
                        </td>

                        <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap font-body text-body-md tabular-nums text-text-primary">
                          {log.entityId != null && log.entityId !== '' ? String(log.entityId) : '—'}
                        </td>

                        <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap font-body text-body-md tabular-nums text-text-secondary">
                          {formatUtcToVietnamDateTime(log.createdAt)}
                        </td>

                        <td className="px-3 py-2.5 sm:px-5 sm:py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onOpenDetail?.(log)}
                            className="h-9 px-3.5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy font-body text-body-strong transition-colors duration-state-change cursor-pointer"
                          >
                            Chi tiết
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Modal Chi tiết nhật ký (A-07-DETAIL) */}
      {/* Modal Chi tiết nhật ký (A-07-DETAIL) */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/50 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-detail-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseDetail?.();
            }
          }}
        >
          <div className="bg-surface border border-border-strong rounded-lg sm:rounded-md w-full max-w-3xl shadow-xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Header cố định */}
            <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:pt-6 sm:pb-4 border-b border-border shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-soft-blue text-on-soft-blue border border-border-strong flex items-center justify-center shrink-0">
                  <History className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2
                    id="log-detail-title"
                    className="font-headline text-headline-md text-text-primary truncate"
                  >
                    Chi tiết nhật ký
                  </h2>
                  <span className="font-body text-body-md tabular-nums text-text-secondary truncate">
                    {`${selectedEntityId !== '—' ? selectedEntityId : `#${selectedLog.id}`} · ${formatUtcToVietnamDateTime(selectedLog.createdAt)}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onCloseDetail}
                aria-label="Đóng"
                className="w-10 h-10 rounded flex items-center justify-center text-text-primary hover:bg-soft-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Nội dung cuộn riêng */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-5">
              {/* Metadata: Mobile 1 cột · Tablet 2 cột · Laptop/Desktop 4 cột co giãn theo độ rộng chữ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1.7fr)_minmax(0,0.7fr)] gap-4 bg-background border border-border rounded p-3.5 sm:p-4">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-text-secondary">
                    Người thực hiện
                  </span>
                  <span className="font-body text-body-strong text-text-primary break-words">
                    {selectedActor.primary}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-text-secondary">Hành động</span>
                  <span className="font-body text-body-md text-text-primary break-words">
                    {selectedLog.action}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-text-secondary">Đối tượng</span>
                  <span className="font-body text-body-md text-text-primary break-words">
                    {selectedLog.entityType || '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-sm text-text-secondary">ID đối tượng</span>
                  <span className="font-body text-body-md tabular-nums text-text-primary">
                    {selectedEntityId}
                  </span>
                </div>
              </div>

              {/* Old vs New Values Diff */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-label text-label-md text-text-primary">
                      Giá trị cũ (oldValue)
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-background text-text-secondary border border-border font-label text-label-sm whitespace-nowrap shrink-0">
                      Trước thay đổi
                    </span>
                  </div>
                  <div className="bg-background border border-border rounded p-3.5 font-body text-body-md text-text-secondary flex flex-col gap-1.5 min-h-[96px] break-all">
                    {diffData.oldLines.length > 0 ? (
                      diffData.oldLines.map((line, index) => <div key={index}>{line}</div>)
                    ) : (
                      <div>Không có dữ liệu trước thay đổi</div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-label text-label-md text-text-primary">
                      Giá trị mới (newValue)
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-info-soft text-on-info-soft border border-info/30 font-label text-label-sm whitespace-nowrap shrink-0">
                      Sau thay đổi
                    </span>
                  </div>
                  <div className="bg-info-soft border border-info/30 rounded p-3.5 font-body text-body-md text-on-info-soft flex flex-col gap-1.5 min-h-[96px] break-all">
                    {diffData.newLines.length > 0 ? (
                      diffData.newLines.map((line, index) => <div key={index}>{line}</div>)
                    ) : (
                      <div>Không có dữ liệu chi tiết</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer cố định */}
            <div className="flex items-center justify-end gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-t border-border shrink-0">
              <button
                type="button"
                onClick={onCloseDetail}
                className={SECONDARY_BUTTON_CLASS}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}