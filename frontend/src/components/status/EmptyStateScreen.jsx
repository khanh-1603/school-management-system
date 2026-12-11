import { Inbox, RefreshCw } from 'lucide-react';
import { StatusStateCard } from './StatusStateCard';

const DEFAULT_STUDENTS = [
  { value: 'AT200101', label: 'Nguyễn Minh Anh · AT200101' },
  { value: 'DT210305', label: 'Nguyễn Hải Yến · DT210305' },
];

const DEFAULT_SEMESTERS = [
  { value: '2026-2027-2', label: 'Học kỳ 2 · 2026–2027 (Mới mở)' },
  { value: '2026-2027-1', label: 'Học kỳ 1 · 2026–2027' },
];

/**
 * S-EMPTY · Trạng thái trống (Empty State)
 * Tái sử dụng được cho màn Kết quả học tập hoặc các màn danh sách có bộ lọc.
 */
export function EmptyStateScreen({
  title = 'Kết quả học tập',
  description = 'Theo dõi điểm thành phần và tổng kết theo từng học kỳ.',
  showFilters = true,
  students = DEFAULT_STUDENTS,
  semesters = DEFAULT_SEMESTERS,
  selectedStudent = DEFAULT_STUDENTS[0].value,
  selectedSemester = DEFAULT_SEMESTERS[0].value,
  onStudentChange,
  onSemesterChange,
  emptyTitle = 'Chưa có dữ liệu điểm trong học kỳ này',
  emptyDescription,
  primaryActionLabel = 'Xem học kỳ trước',
  secondaryActionLabel = 'Tải lại',
  onPrimaryAction,
  onReload,
  className = '',
}) {
  const currentStudentLabel =
    students.find((s) => s.value === selectedStudent)?.label.split(' · ')[0] ??
    'Nguyễn Minh Anh';
  const currentSemesterLabel =
    semesters
      .find((s) => s.value === selectedSemester)
      ?.label.replace(' (Mới mở)', '') ?? 'Học kỳ 2 · 2026–2027';

  const resolvedEmptyDescription =
    emptyDescription ??
    `Giáo viên bộ môn chưa cập nhật điểm cho học sinh ${currentStudentLabel} ở ${currentSemesterLabel}. Dữ liệu sẽ hiển thị ngay khi được lưu.`;

  return (
    <div className={`flex flex-col gap-6 w-full flex-1 ${className}`}>
      {/* Tiêu đề trang */}
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg text-text-primary">{title}</h1>
        <p className="text-body-md text-text-secondary">{description}</p>
      </div>

      {/* Thanh bộ lọc */}
      {showFilters && (
        <div className="bg-surface border border-border rounded-md p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="empty-filter-student"
                className="text-label-md text-text-primary"
              >
                Học sinh
              </label>
              <select
                id="empty-filter-student"
                value={selectedStudent}
                onChange={(e) => onStudentChange?.(e.target.value)}
                className="h-control-height px-3 rounded bg-surface border border-border-strong text-body-md text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-navy focus:border-primary-navy"
              >
                {students.map((student) => (
                  <option key={student.value} value={student.value}>
                    {student.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="empty-filter-semester"
                className="text-label-md text-text-primary"
              >
                Học kỳ
              </label>
              <select
                id="empty-filter-semester"
                value={selectedSemester}
                onChange={(e) => onSemesterChange?.(e.target.value)}
                className="h-control-height px-3 rounded bg-surface border border-border-strong text-body-md text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-navy focus:border-primary-navy"
              >
                {semesters.map((semester) => (
                  <option key={semester.value} value={semester.value}>
                    {semester.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Thẻ trạng thái trống */}
      <StatusStateCard
        variant="neutral"
        icon={<Inbox className="w-7 h-7" />}
        title={emptyTitle}
        description={resolvedEmptyDescription}
        primaryAction={{
          label: primaryActionLabel,
          onClick: onPrimaryAction,
        }}
        secondaryAction={{
          label: secondaryActionLabel,
          icon: <RefreshCw className="w-[18px] h-[18px]" />,
          onClick: onReload,
        }}
        className="flex-1 p-12"
      />
    </div>
  );
}
