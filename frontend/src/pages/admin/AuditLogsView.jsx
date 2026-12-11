import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  FileSearch,
  History,
  IdCard,
  LogOut,
  Menu,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ENTITY_TYPE_OPTIONS,
} from '../../constants/audit';
import { formatCurrentVietnamDate, formatUtcToVietnamDateTime } from '../../utils/dateTime';
import {
  EmptyStateScreen,
  ForbiddenScreen,
  LoadingStateScreen,
  NetworkErrorScreen,
  StatusStateCard,
} from '../../components/status';

/**
 * Định dạng `oldValue` hoặc `newValue` để hiển thị chỉ đọc trong modal chi tiết.
 * Hỗ trợ cả trường hợp backend trả JSON object đã parse, chuỗi JSON thô hoặc `null`.
 *
 * @param {unknown} value Giá trị `oldValue` hoặc `newValue` từ bản ghi nhật ký.
 * @returns {string} Chuỗi JSON đã thụt dòng hoặc `Không có (null)`.
 */
function formatAuditPayload(value) {
  if (value === null || value === undefined || value === '') {
    return 'Không có (null)';
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return value;
    }
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * Danh sách liên kết điều hướng của phân hệ Quản trị.
 *
 * @readonly
 * @type {ReadonlyArray<{ to: string, label: string, icon: import('lucide-react').LucideIcon, active: boolean }>}
 */
const ADMIN_NAV_ITEMS = Object.freeze([
  { to: '/admin/users', label: 'Tài khoản', icon: UserCog, active: false },
  { to: '/admin/classes', label: 'Lớp học', icon: BookOpen, active: false },
  { to: '/admin/students', label: 'Hồ sơ học sinh', icon: IdCard, active: false },
  { to: '/admin/parent-links', label: 'Liên kết phụ huynh', icon: Users, active: false },
  { to: '/admin/assignments', label: 'Phân công giảng dạy', icon: ClipboardList, active: false },
  { to: '/admin/audit-logs', label: 'Nhật ký', icon: History, active: true },
]);

/**
 * Nhãn hiển thị tiếng Việt theo mã vai trò hệ thống.
 *
 * @readonly
 * @type {Record<string, string>}
 */
const ROLE_LABELS = Object.freeze({
  ADMIN: 'Quản trị viên',
  TEACHER: 'Giáo viên',
  PARENT: 'Phụ huynh',
});

/**
 * Props đầu vào cho giao diện thuần `AuditLogsView`.
 *
 * @typedef {object} AuditLogsViewProps
 * @property {{ fullName?: string, role?: string } | null} user Thông tin tài khoản đang đăng nhập.
 * @property {import('./AuditLogsPage').AuditLogFilters} draftFilters Giá trị đang nhập trong form bộ lọc.
 * @property {import('./AuditLogsPage').AuditLogFilters} appliedFilters Giá trị bộ lọc đang áp dụng cho bảng hiện tại.
 * @property {import('./AuditLogsPage').AuditLogItem[]} items Danh sách bản ghi nhật ký đã tải.
 * @property {boolean} isLoading Trạng thái đang gọi API tải danh sách.
 * @property {boolean} isLoggingOut Trạng thái đang thực hiện đăng xuất.
 * @property {import('./AuditLogsPage').AuditPageError | null} error Thông tin lỗi hiện tại nếu có.
 * @property {import('./AuditLogsPage').AuditLogItem | null} selectedLog Bản ghi đang được chọn để xem chi tiết.
 * @property {(event: import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void} onFilterChange Handler cập nhật trường lọc nháp.
 * @property {(event: import('react').SyntheticEvent<HTMLFormElement>) => void} onApplyFilters Handler submit áp dụng bộ lọc.
 * @property {() => void} onResetFilters Handler xóa toàn bộ bộ lọc.
 * @property {() => void} onRetry Handler tải lại dữ liệu khi gặp lỗi.
 * @property {() => void} onGoHome Handler điều hướng về trang chính.
 * @property {() => Promise<void>} onLogout Handler đăng xuất khỏi hệ thống.
 * @property {() => Promise<void>} onSwitchAccount Handler đăng xuất và chuyển sang trang đăng nhập.
 * @property {(item: import('./AuditLogsPage').AuditLogItem | null) => void} onSelectLog Handler chọn hoặc đóng bản ghi chi tiết.
 */

/**
 * Giao diện hiển thị thuần cho màn hình `A-07 · Nhật ký kiểm toán`.
 * Tích hợp đầy đủ 5 trạng thái từ `components/status` (`LoadingStateScreen`, `ForbiddenScreen`,
 * `NetworkErrorScreen`, `EmptyStateScreen`, `StatusStateCard`).
 *
 * @param {AuditLogsViewProps} props Toàn bộ dữ liệu và callback điều khiển từ `AuditLogsPage`.
 * @returns {import('react').JSX.Element} Cây giao diện responsive đầy đủ cho màn A-07.
 */
export default function AuditLogsView({
  user,
  draftFilters,
  items,
  isLoading,
  isLoggingOut,
  error,
  selectedLog,
  onFilterChange,
  onApplyFilters,
  onResetFilters,
  onRetry,
  onGoHome,
  onLogout,
  onSwitchAccount,
  onSelectLog,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (selectedLog) {
          onSelectLog(null);
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLog, mobileMenuOpen, onSelectLog]);

  const resolvedRoleLabel = (user?.role && ROLE_LABELS[user.role]) || user?.role || 'Người dùng';

  /**
   * Render nội dung điều hướng thanh bên dùng chung cho Desktop và Mobile Drawer.
   *
   * @returns {import('react').JSX.Element} Khối điều hướng Admin.
   */
  const renderSidebarContent = () => (
    <>
      <div className="flex flex-col gap-6">
        {/* Brand Lockup: Mái Trường Mở */}
        <div className="flex items-center gap-3 px-2 pt-2">
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="36" height="36" rx="8" fill="#FFFFFF" fillOpacity="0.14" />
            <path
              d="M8 17L18 10L28 17"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M11 19V25.5C11 26.05 11.45 26.5 12 26.5H18V19.5L11 19Z"
              fill="#93C5FD"
            />
            <path
              d="M25 19V25.5C25 26.05 24.55 26.5 24 26.5H18V19.5L25 19Z"
              fill="#FFFFFF"
            />
          </svg>
          <div className="min-w-0">
            <div className="text-title-md text-on-primary-navy leading-tight">
              Sổ liên lạc điện tử
            </div>
            <div className="text-label-sm text-on-navy-secondary mt-0.5">
              Kết nối cùng gia đình
            </div>
          </div>
        </div>

        {/* Admin Navigation */}
        <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
          <span className="px-3 pb-1 text-label-sm text-on-navy-secondary uppercase tracking-wider">
            Quản trị
          </span>

          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`h-12 px-3 rounded flex items-center gap-3 transition-colors ${
                  item.active
                    ? 'bg-primary-blue text-on-primary-blue shadow-sm text-body-strong'
                    : 'text-on-primary-navy hover:bg-navy-hover text-body-md'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="pt-4 border-t border-on-navy-secondary/20 flex flex-col gap-3 px-2">
        <div className="text-label-sm text-on-navy-secondary">
          Cổng thông tin nhà trường
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="h-control-height px-3 rounded flex items-center gap-3 text-on-primary-navy hover:bg-navy-hover transition-colors text-left cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="text-body-strong">
            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
          </span>
        </button>
      </div>
    </>
  );

  /**
   * Render nội dung vùng kết quả theo đúng trạng thái tải / lỗi / trống / dữ liệu.
   *
   * @returns {import('react').JSX.Element} Component trạng thái hoặc bảng nhật ký.
   */
  const renderResultsContent = () => {
    if (isLoading) {
      return (
        <LoadingStateScreen
          title="Nhật ký kiểm toán"
          description="Đang đồng bộ dữ liệu nhật ký kiểm toán..."
          showFilters={false}
          showKpis={false}
          columns={[
            'Người thực hiện',
            'Hành động',
            'Đối tượng',
            'ID đối tượng',
            'Thời điểm',
            'Thao tác',
          ]}
          rowsCount={5}
        />
      );
    }

    if (error?.kind === 'forbidden') {
      return (
        <ForbiddenScreen
          userRole={resolvedRoleLabel}
          userName={user?.fullName || 'Chưa xác định'}
          targetArea="Nhật ký kiểm toán"
          onGoHome={onGoHome}
          onSwitchAccount={onSwitchAccount}
        />
      );
    }

    if (error?.kind === 'not_found') {
      return (
        <StatusStateCard
          variant="warning"
          icon={FileSearch}
          badge="HTTP 404 · Not Found"
          title="Không tìm thấy tài nguyên nhật ký"
          description={
            error.message || 'Tài nguyên nhật ký kiểm toán yêu cầu không tồn tại trên hệ thống.'
          }
          primaryAction={{ label: 'Thử lại', onClick: onRetry }}
          secondaryAction={{ label: 'Quay về trang chính', onClick: onGoHome }}
        />
      );
    }

    if (error?.kind === 'server') {
      return <NetworkErrorScreen onRetry={onRetry} onGoHome={onGoHome} />;
    }

    if (error && error.kind !== 'validation') {
      return (
        <StatusStateCard
          variant="danger"
          icon={AlertCircle}
          badge="Lỗi hệ thống"
          title="Không thể tải nhật ký kiểm toán"
          description={error.message || 'Đã xảy ra lỗi ngoài dự kiến. Vui lòng thử lại.'}
          primaryAction={{ label: 'Thử lại', onClick: onRetry }}
          secondaryAction={{ label: 'Quay về trang chính', onClick: onGoHome }}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyStateScreen
          title="Danh sách nhật ký"
          description="Không có bản ghi nào khớp với điều kiện lọc hiện tại."
          showFilters={false}
          emptyTitle="Chưa có dữ liệu nhật ký"
          emptyDescription="Không tìm thấy bản ghi nhật ký kiểm toán nào phù hợp với bộ lọc."
          primaryActionLabel="Xóa lọc"
          onPrimaryAction={onResetFilters}
          onReload={onRetry}
        />
      );
    }

    return (
      <div className="border border-border-strong rounded-md overflow-x-auto bg-surface">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead className="bg-soft-blue border-b border-border-strong">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 bg-soft-blue px-5 py-3.5 text-title-md text-text-primary"
              >
                Người thực hiện
              </th>
              <th scope="col" className="px-5 py-3.5 text-title-md text-text-primary">
                Hành động
              </th>
              <th scope="col" className="px-5 py-3.5 text-title-md text-text-primary">
                Đối tượng
              </th>
              <th scope="col" className="px-5 py-3.5 text-title-md text-text-primary">
                ID đối tượng
              </th>
              <th scope="col" className="px-5 py-3.5 text-title-md text-text-primary">
                Thời điểm
              </th>
              <th
                scope="col"
                className="px-5 py-3.5 text-title-md text-text-primary text-center w-36"
              >
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.id} className="group hover:bg-background transition-colors">
                <td className="sticky left-0 z-10 bg-surface group-hover:bg-background px-5 py-3.5 text-body-strong text-text-primary transition-colors">
                  {item.actorId || 'Hệ thống'}
                </td>
                <td className="px-5 py-3.5 text-mono-sm text-text-primary">
                  {item.action}
                </td>
                <td className="px-5 py-3.5 text-body-md text-text-primary">
                  {item.entityType}
                </td>
                <td className="px-5 py-3.5 text-mono-sm tabular-nums text-text-primary">
                  {item.entityId}
                </td>
                <td className="px-5 py-3.5 text-mono-sm tabular-nums text-text-secondary">
                  {formatUtcToVietnamDateTime(item.createdAt)}
                </td>
                <td className="px-5 py-3.5 text-center">
                  <button
                    type="button"
                    onClick={() => onSelectLog(item)}
                    className="h-control-height px-4 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 text-body-strong transition-colors cursor-pointer"
                  >
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-background text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-primary-navy text-on-primary-navy min-h-screen flex-col justify-between p-4">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-text-primary/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-primary-navy text-on-primary-navy min-h-screen flex flex-col justify-between p-4">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-3 w-9 h-9 rounded flex items-center justify-center text-on-primary-navy hover:bg-navy-hover cursor-pointer"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="h-20 bg-surface border-b border-border px-page-mobile lg:px-page-desktop flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-11 h-11 rounded flex items-center justify-center text-text-primary hover:bg-background cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-label-md text-text-secondary">
              <span>Quản trị</span>
              <span aria-hidden="true">/</span>
              <span className="text-text-primary">Nhật ký kiểm toán</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-soft-blue text-on-soft-blue flex items-center justify-center text-label-md">
              QT
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-body-strong text-text-primary leading-tight">
                {user?.fullName || 'Quản trị hệ thống'}
              </span>
              <span className="text-label-sm text-text-secondary">{resolvedRoleLabel}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-page-mobile lg:p-page-desktop flex flex-col gap-6">
          {/* Page Title */}
          <div className="flex flex-col gap-1">
            <h1 className="text-headline-lg text-text-primary">Nhật ký kiểm toán</h1>
            <p className="text-body-md text-text-secondary">
              Tra cứu lịch sử thay đổi. Nhật ký chỉ đọc.
            </p>
          </div>

          {/* Audit Log Card */}
          <section className="bg-surface border border-border rounded-md p-6 flex flex-col gap-5">
            {/* Filter Form */}
            <form onSubmit={onApplyFilters} noValidate className="flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-text-primary">ID học sinh</span>
                  <input
                    name="studentId"
                    type="text"
                    inputMode="numeric"
                    value={draftFilters.studentId}
                    onChange={onFilterChange}
                    placeholder="VD: 12"
                    className="h-control-height px-3.5 rounded border border-border-strong bg-surface text-body-md text-text-primary placeholder:text-text-muted focus:border-2 focus:border-primary-navy focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-text-primary">Hành động</span>
                  <select
                    name="action"
                    value={draftFilters.action}
                    onChange={onFilterChange}
                    className="h-control-height px-3.5 rounded border border-border-strong bg-surface text-body-md text-text-primary focus:border-2 focus:border-primary-navy focus:outline-none"
                  >
                    {!AUDIT_ACTION_OPTIONS.some((opt) => opt.value === '') && (
                      <option value="">-- Tất cả --</option>
                    )}
                    {AUDIT_ACTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-text-primary">Loại đối tượng</span>
                  <select
                    name="entityType"
                    value={draftFilters.entityType}
                    onChange={onFilterChange}
                    className="h-control-height px-3.5 rounded border border-border-strong bg-surface text-body-md text-text-primary focus:border-2 focus:border-primary-navy focus:outline-none"
                  >
                    {!AUDIT_ENTITY_TYPE_OPTIONS.some((opt) => opt.value === '') && (
                      <option value="">-- Tất cả --</option>
                    )}
                    {AUDIT_ENTITY_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-text-primary">ID đối tượng</span>
                  <input
                    name="entityId"
                    type="text"
                    value={draftFilters.entityId}
                    onChange={onFilterChange}
                    placeholder="Nhập ID"
                    className="h-control-height px-3.5 rounded border border-border-strong bg-surface text-mono-sm text-text-primary placeholder:text-text-muted focus:border-2 focus:border-primary-navy focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onResetFilters}
                  disabled={isLoading}
                  className="h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 text-body-strong transition-colors cursor-pointer disabled:opacity-60"
                >
                  Xóa lọc
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="h-control-height px-5 rounded bg-primary-blue text-on-primary-blue hover:bg-primary-blue-hover text-body-strong transition-colors cursor-pointer disabled:opacity-60"
                >
                  Áp dụng lọc
                </button>
              </div>
            </form>

            {/* Validation Error Banner (400 / client validation) */}
            {error?.kind === 'validation' && (
              <div
                role="alert"
                className="rounded p-4 border bg-danger-soft border-danger/30 text-on-danger-soft flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1 text-body-md">
                  <span>{error.message}</span>
                  {error.fields.length > 0 && (
                    <ul className="list-disc list-inside text-label-sm">
                      {error.fields.map((fieldError, index) => (
                        <li key={`${fieldError.field}-${index}`}>
                          <code className="font-mono font-semibold">{fieldError.field}</code>:{' '}
                          {fieldError.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* Content States & Data Table */}
            {renderResultsContent()}
          </section>

          {/* Page Footer */}
          <footer className="mt-auto pt-4 border-t border-border flex items-center justify-between text-label-sm text-text-secondary">
            <span>Sổ liên lạc điện tử</span>
            <span>{formatCurrentVietnamDate()}</span>
          </footer>
        </main>
      </div>

      {/* Log Detail Modal (A-07-DETAIL) */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-detail-title"
        >
          <div className="bg-surface border border-border-strong rounded-md w-full max-w-2xl p-6 shadow-xl flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-soft-blue text-on-soft-blue border border-border-strong flex items-center justify-center shrink-0">
                  <History className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h2 id="log-detail-title" className="text-headline-md text-text-primary">
                    Chi tiết nhật ký
                  </h2>
                  <span className="text-mono-sm tabular-nums text-text-secondary">
                    {selectedLog.entityId} · {formatUtcToVietnamDateTime(selectedLog.createdAt)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectLog(null)}
                className="w-10 h-10 rounded flex items-center justify-center text-text-primary hover:bg-soft-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy cursor-pointer shrink-0"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Event Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-background border border-border rounded p-3.5">
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-text-secondary">Người thực hiện</span>
                <span className="text-body-strong text-text-primary">
                  {selectedLog.actorId || 'Hệ thống'}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-text-secondary">Hành động</span>
                <span className="text-mono-sm text-text-primary">{selectedLog.action}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-text-secondary">Đối tượng</span>
                <span className="text-body-md text-text-primary">{selectedLog.entityType}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-text-secondary">ID đối tượng</span>
                <span className="text-mono-sm tabular-nums text-text-primary">
                  {selectedLog.entityId}
                </span>
              </div>
            </div>

            {/* Old vs New Values Diff */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-label-md text-text-primary">Giá trị cũ (oldValue)</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-background text-text-secondary border border-border text-label-sm">
                    Trước thay đổi
                  </span>
                </div>
                <pre className="bg-background border border-border rounded p-3.5 text-mono-sm text-text-secondary whitespace-pre-wrap break-words flex-1">
                  {formatAuditPayload(selectedLog.oldValue)}
                </pre>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-label-md text-text-primary">Giá trị mới (newValue)</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-info-soft text-on-info-soft border border-info/30 text-label-sm">
                    Sau thay đổi
                  </span>
                </div>
                <pre className="bg-info-soft border border-info/30 rounded p-3.5 text-mono-sm text-on-info-soft whitespace-pre-wrap break-words flex-1">
                  {formatAuditPayload(selectedLog.newValue)}
                </pre>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => onSelectLog(null)}
                className="h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy text-body-strong cursor-pointer"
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
