import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Calendar,
  ClipboardCheck,
  FileSearch,
  FileText,
  GraduationCap,
  LogOut,
  Megaphone,
  Menu,
  X,
} from 'lucide-react';
import {
  EmptyStateScreen,
  ForbiddenScreen,
  LoadingStateScreen,
  NetworkErrorScreen,
  StatusStateCard,
} from '../../components/status';
import {
  formatCurrentVietnamDate,
  formatUtcToVietnamDateTime,
} from '../../utils/dateTime';

/**
 * Danh sách 6 mục điều hướng chuẩn của phân hệ Phụ huynh (`P-07` active).
 *
 * @readonly
 * @type {ReadonlyArray<{ to: string, label: string, icon: import('lucide-react').LucideIcon, active: boolean }>}
 */
const PARENT_NAV_ITEMS = Object.freeze([
  { to: '/parent/students', label: 'Học sinh', icon: GraduationCap, active: false },
  { to: '/parent/grades', label: 'Kết quả học tập', icon: BarChart3, active: false },
  { to: '/parent/attendance', label: 'Điểm danh', icon: ClipboardCheck, active: false },
  { to: '/parent/leave-requests', label: 'Đơn xin nghỉ', icon: FileText, active: false },
  { to: '/parent/timetable', label: 'Thời khóa biểu', icon: Calendar, active: false },
  { to: '/parent/announcements', label: 'Thông báo lớp', icon: Megaphone, active: true },
]);

/**
 * Lấy 2 ký tự viết tắt từ họ tên tiếng Việt để hiển thị trên avatar tròn.
 * Ví dụ: `"Nguyễn Minh Anh"` -> `"MA"`, `"Nguyễn Văn Hùng"` -> `"VH"`.
 *
 * @param {string | null | undefined} fullName Họ tên đầy đủ.
 * @param {string} [fallback='PH'] Chuỗi dự phòng khi tên rỗng.
 * @returns {string} Hai ký tự viết hoa.
 */
function getNameInitials(fullName, fallback = 'PH') {
  if (!fullName || typeof fullName !== 'string') {
    return fallback;
  }

  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return fallback;
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const lastTwo = parts.slice(-2);
  return `${lastTwo[0][0] || ''}${lastTwo[1][0] || ''}`.toUpperCase() || fallback;
}

/**
 * Định dạng timestamp ISO 8601 UTC sang dạng `DD/MM/YYYY · HH:mm` theo đúng đặc tả `P-07`.
 * Tận dụng `formatUtcToVietnamDateTime` để đảm bảo đồng bộ múi giờ `Asia/Ho_Chi_Minh`.
 *
 * @param {string | null | undefined} isoTimestamp Chuỗi thời gian ISO 8601 UTC từ API.
 * @returns {string} Chuỗi ngày giờ dạng `DD/MM/YYYY · HH:mm` hoặc `—`.
 */
function formatAnnouncementDateTime(isoTimestamp) {
  const formatted = formatUtcToVietnamDateTime(isoTimestamp);
  if (!formatted || formatted === '—') {
    return '—';
  }

  const [datePart, timePart] = formatted.split(' ');
  if (!datePart || !timePart) {
    return formatted;
  }

  const shortTime = timePart.slice(0, 5);
  return `${datePart} · ${shortTime}`;
}

/**
 * Xác định thông báo có thuộc nhóm `Quan trọng` hay không dựa trên các trường có thể có của DTO.
 *
 * @param {import('./ParentAnnouncementsPage').ClassAnnouncementItem} item Bản ghi thông báo.
 * @returns {boolean} `true` nếu là thông báo quan trọng.
 */
function isImportantAnnouncement(item) {
  if (item?.isImportant === true) {
    return true;
  }

  const marker = String(item?.priority ?? item?.category ?? '').toUpperCase();
  return marker === 'IMPORTANT' || marker === 'HIGH' || marker === 'URGENT';
}

/**
 * Chuẩn hóa nhãn người đăng hiển thị ở góc phải hàng meta (ví dụ: `GVCN Lê Thị Thu Hương`).
 *
 * @param {import('./ParentAnnouncementsPage').ClassAnnouncementItem} item Bản ghi thông báo.
 * @returns {string} Nhãn người đăng đã chuẩn hóa.
 */
function formatAuthorLabel(item) {
  const rawAuthor = String(item?.authorName ?? item?.createdByName ?? '').trim();
  if (!rawAuthor) {
    return 'Giáo viên chủ nhiệm';
  }
  if (/^gvcn\b/i.test(rawAuthor)) {
    return rawAuthor;
  }
  return `GVCN ${rawAuthor}`;
}

/**
 * Ghép chuỗi thông tin lớp dưới tên học sinh (ví dụ: `AT200101 · An toàn K20-1 · AT20A`).
 *
 * @param {import('./ParentAnnouncementsPage').LinkedStudentItem} student Học sinh đang chọn.
 * @returns {string} Chuỗi metadata ngăn cách bởi dấu chấm giữa `·`.
 */
function formatStudentSubline(student) {
  return [student.studentCode, student.className, student.classCode]
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(' · ');
}

/**
 * Props đầu vào cho giao diện thuần `ParentAnnouncementsView`.
 *
 * @typedef {object} ParentAnnouncementsViewProps
 * @property {{ fullName?: string, role?: string } | null} user Thông tin tài khoản phụ huynh đang đăng nhập.
 * @property {import('./ParentAnnouncementsPage').LinkedStudentItem[]} students Danh sách con đã liên kết.
 * @property {import('./ParentAnnouncementsPage').LinkedStudentItem | null} selectedStudent Học sinh đang được chọn xem.
 * @property {import('./ParentAnnouncementsPage').ClassAnnouncementItem[]} items Danh sách thông báo của lớp.
 * @property {boolean} isLoading Trạng thái đang tải dữ liệu học sinh hoặc thông báo.
 * @property {boolean} isLoggingOut Trạng thái đang xử lý đăng xuất.
 * @property {import('./ParentAnnouncementsPage').ParentAnnouncementError | null} error Trạng thái lỗi hiện tại nếu có.
 * @property {(studentId: string) => void} onSelectStudent Handler đổi học sinh đang xem.
 * @property {() => void} onRetry Handler tải lại dữ liệu.
 * @property {() => void} onGoHome Handler điều hướng về trang chính phụ huynh.
 * @property {() => Promise<void>} onLogout Handler đăng xuất khỏi hệ thống.
 * @property {() => Promise<void>} onSwitchAccount Handler đăng xuất và chuyển sang trang đăng nhập.
 */

/**
 * Giao diện hiển thị thuần cho màn hình `P-07 · Thông báo lớp` (vai trò Phụ huynh, chế độ chỉ đọc).
 *
 * @param {ParentAnnouncementsViewProps} props Toàn bộ dữ liệu và callback từ `ParentAnnouncementsPage`.
 * @returns {import('react').JSX.Element} Cây giao diện responsive đầy đủ cho màn `P-07`.
 */
export default function ParentAnnouncementsView({
  user,
  students,
  selectedStudent,
  items,
  isLoading,
  isLoggingOut,
  error,
  onSelectStudent,
  onRetry,
  onGoHome,
  onLogout,
  onSwitchAccount,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const parentDisplayName = user?.fullName || 'Phụ huynh';
  const parentInitials = getNameInitials(parentDisplayName, 'PH');

  /**
   * Render nội dung Sidebar dùng chung cho Desktop (`w-64`) và Mobile Drawer.
   *
   * @returns {import('react').JSX.Element} Khối điều hướng Phụ huynh.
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

        {/* Parent Navigation */}
        <nav aria-label="Điều hướng chính" className="flex flex-col gap-1.5">
          <span className="px-3 pb-1 text-label-sm text-on-navy-secondary uppercase tracking-wider">
            Phụ huynh
          </span>

          {PARENT_NAV_ITEMS.map((item) => {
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
   * Render vùng danh sách thông báo hoặc màn hình trạng thái tương ứng.
   *
   * @returns {import('react').JSX.Element} Nội dung vùng danh sách thông báo.
   */
  const renderAnnouncementsBody = () => {
    if (isLoading) {
      return (
        <LoadingStateScreen
          title="Thông báo lớp"
          description="Đang tải danh sách thông báo từ giáo viên chủ nhiệm..."
          showFilters={false}
          showKpis={false}
          columns={['Phân loại', 'Tiêu đề thông báo', 'Người đăng', 'Thời gian']}
          rowsCount={3}
        />
      );
    }

    if (error?.kind === 'forbidden') {
      return (
        <ForbiddenScreen
          userRole="Phụ huynh"
          userName={parentDisplayName}
          targetArea="Thông báo lớp"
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
          title="Không tìm thấy thông báo lớp"
          description={
            error.message || 'Không tìm thấy lớp học hoặc thông báo được yêu cầu.'
          }
          primaryAction={{ label: 'Thử lại', onClick: onRetry }}
          secondaryAction={{ label: 'Quay về trang chính', onClick: onGoHome }}
        />
      );
    }

    if (error?.kind === 'server') {
      return <NetworkErrorScreen onRetry={onRetry} onGoHome={onGoHome} />;
    }

    if (error) {
      return (
        <StatusStateCard
          variant="danger"
          icon={AlertCircle}
          badge="Lỗi tải dữ liệu"
          title="Không thể hiển thị thông báo lớp"
          description={error.message || 'Đã xảy ra lỗi ngoài dự kiến. Vui lòng thử lại.'}
          primaryAction={{ label: 'Thử lại', onClick: onRetry }}
          secondaryAction={{ label: 'Quay về trang chính', onClick: onGoHome }}
        />
      );
    }

    if (students.length === 0) {
      return (
        <EmptyStateScreen
          title="Thông báo lớp"
          description="Tài khoản chưa được liên kết với hồ sơ học sinh."
          showFilters={false}
          emptyTitle="Chưa có học sinh liên kết"
          emptyDescription="Tài khoản phụ huynh hiện chưa liên kết với học sinh nào. Vui lòng liên hệ nhà trường để cập nhật hồ sơ con."
          primaryActionLabel="Quay về trang chính"
          onPrimaryAction={onGoHome}
          onReload={onRetry}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyStateScreen
          title="Thông báo lớp"
          description="Tin tức và nhắc việc từ giáo viên chủ nhiệm lớp đang theo dõi."
          showFilters={false}
          emptyTitle="Lớp chưa có thông báo mới"
          emptyDescription="Giáo viên chủ nhiệm chưa đăng thông báo nào cho lớp học này."
          primaryActionLabel="Tải lại"
          onPrimaryAction={onRetry}
          onReload={onRetry}
        />
      );
    }

    return (
      <section aria-label="Danh sách thông báo lớp" className="flex flex-col gap-4">
        {items.map((item) => {
          const important = isImportantAnnouncement(item);
          return (
            <article
              key={item.id}
              className={`bg-surface rounded-md p-6 flex flex-col gap-3 ${
                important ? 'border border-border-strong' : 'border border-border'
              }`}
            >
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {important ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-info-soft text-on-info-soft text-label-sm">
                      Quan trọng
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-soft-blue text-on-soft-blue text-label-sm">
                      Thông báo lớp
                    </span>
                  )}
                  <span className="text-mono-sm text-text-secondary">
                    {formatAnnouncementDateTime(item.createdAt)}
                  </span>
                </div>

                <span className="text-label-sm text-text-secondary">
                  {formatAuthorLabel(item)}
                </span>
              </div>

              <h3 className="text-headline-md text-text-primary">{item.title}</h3>

              <p className="text-body-md text-text-primary max-w-prose whitespace-pre-line">
                {item.content}
              </p>
            </article>
          );
        })}
      </section>
    );
  };

  return (
    <div className="min-h-screen flex bg-background text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-primary-navy text-on-primary-navy min-h-screen flex-col justify-between p-4">
        {renderSidebarContent()}
      </aside>

      {/* Mobile & Tablet Drawer */}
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
              className="absolute right-3 top-3 w-10 h-10 rounded flex items-center justify-center text-on-primary-navy hover:bg-navy-hover cursor-pointer"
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
              <span>Phụ huynh</span>
              <span aria-hidden="true">/</span>
              <span className="text-text-primary">Thông báo lớp</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-soft-blue text-on-soft-blue flex items-center justify-center text-label-md">
              {parentInitials}
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-body-strong text-text-primary leading-tight">
                {parentDisplayName}
              </span>
              <span className="text-label-sm text-text-secondary">Phụ huynh</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-page-mobile lg:p-page-desktop flex flex-col gap-6">
          {/* Page Title */}
          <div className="flex flex-col gap-1">
            <h1 className="text-headline-lg text-text-primary">Thông báo lớp</h1>
            <p className="text-body-md text-text-secondary">
              Tin tức và nhắc việc từ giáo viên chủ nhiệm lớp đang theo dõi.
            </p>
          </div>

          {/* Split Student Info Card + Student Selector Dropdown */}
          {selectedStudent && (
            <section
              aria-label="Thông tin học sinh đang xem"
              className="bg-surface border border-border rounded-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-soft-blue text-on-soft-blue flex items-center justify-center text-title-md shrink-0">
                  {getNameInitials(selectedStudent.fullName, 'HS')}
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-headline-md text-text-primary">
                      {selectedStudent.fullName}
                    </h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-soft-blue text-on-soft-blue text-label-sm">
                      Đang theo dõi
                    </span>
                  </div>
                  <p className="text-mono-sm text-text-primary">
                    {formatStudentSubline(selectedStudent) || `Mã lớp #${selectedStudent.classId}`}
                  </p>
                </div>
              </div>

              {students.length > 0 && (
                <label className="flex flex-col gap-1.5 w-full md:w-auto md:min-w-[280px]">
                  <span className="text-label-sm text-text-secondary">
                    Học sinh đang xem
                  </span>
                  <select
                    name="studentId"
                    value={selectedStudent.id}
                    onChange={(e) => onSelectStudent(e.target.value)}
                    disabled={isLoading}
                    className="h-control-height w-full px-3.5 rounded border border-border-strong bg-surface text-body-strong text-text-primary focus:border-2 focus:border-primary-navy focus:outline-none transition-colors disabled:opacity-60"
                  >
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.studentCode
                          ? `${student.fullName} · ${student.studentCode}`
                          : student.fullName}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </section>
          )}

          {/* Announcements List / Status States */}
          {renderAnnouncementsBody()}

          {/* Page Footer */}
          <footer className="mt-auto pt-4 border-t border-border flex items-center justify-between text-label-sm text-text-secondary">
            <span>Sổ liên lạc điện tử</span>
            <span>{formatCurrentVietnamDate()}</span>
          </footer>
        </main>
      </div>
    </div>
  );
}