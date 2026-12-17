import { Inbox, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { StatusStateCard } from "../../../components/status";

export default function ParentStudentsView({ items, dateLabel, onReload, onGoHome }) {
  return (
    <section className="w-full min-w-0 flex flex-col gap-4 sm:gap-6 text-text-primary font-body">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-lg">Học sinh liên kết</h1>
        <p className="text-body-md text-text-secondary">
          Chọn học sinh để xem kết quả học tập, điểm danh, thời khóa biểu và gửi đơn xin nghỉ.
        </p>
      </div>

      {items.length === 0 ? (
        <StatusStateCard
          icon={<Inbox className="w-7 h-7" aria-hidden="true" />}
          title="Chưa có học sinh liên kết"
          description="Vui lòng liên hệ nhà trường để liên kết tài khoản với hồ sơ của con."
          primaryAction={{ label: "Về trang chính", onClick: onGoHome }}
          secondaryAction={{
            label: "Tải lại danh sách",
            icon: <RefreshCw className="w-4 h-4" aria-hidden="true" />,
            onClick: onReload,
          }}
          className="p-3.5 sm:p-6"
        />
      ) : (
        <section
          aria-label="Danh sách học sinh liên kết"
          className="grid grid-cols-1 md:grid-cols-[repeat(2,minmax(0,420px))] 2xl:grid-cols-[repeat(auto-fill,minmax(0,420px))] gap-4 sm:gap-6 items-start"
        >
          {items.map((student) => (
            <article
              key={student.id}
              aria-labelledby={`student-${student.id}-name`}
              className={`min-w-0 bg-surface rounded-md p-3.5 sm:p-6 flex flex-col justify-between gap-6 break-words ${
                student.isSelected
                  ? "border-2 border-primary-blue"
                  : "border border-border-strong"
              }`}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div
                    aria-hidden="true"
                    className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center text-title-md ${
                      student.isSelected
                        ? "bg-soft-blue text-on-soft-blue"
                        : "bg-background border border-border text-text-primary"
                    }`}
                  >
                    {student.initials}
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-label-sm ${
                      student.isSelected
                        ? "bg-soft-blue text-on-soft-blue"
                        : "bg-background border border-border text-text-secondary"
                    }`}
                  >
                    {student.isSelected ? "Đang chọn" : "Đã liên kết"}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h2 id={`student-${student.id}-name`} className="text-headline-md">
                    {student.fullName}
                  </h2>
                  <p className="text-body-md tabular-nums">
                    {[student.studentCode, student.class?.name, student.classCode]
                      .filter(Boolean).join(" · ") || "Chưa cập nhật"}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <dt className="text-label-sm text-text-secondary">Ngày sinh</dt>
                    <dd className="text-body-md tabular-nums">{dateLabel(student.dateOfBirth)}</dd>
                  </div>
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <dt className="text-label-sm text-text-secondary">Khóa học</dt>
                    <dd className="text-body-md tabular-nums">{student.schoolYear || "Chưa cập nhật"}</dd>
                  </div>
                </dl>
              </div>

              <Link
                className={`h-control-height px-5 rounded text-body-strong inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy ${
                  student.isSelected
                    ? "bg-primary-blue text-on-primary-blue hover:bg-primary-blue-hover"
                    : "bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15"
                }`}
                to={`/parent/grades?studentId=${encodeURIComponent(student.id)}`}
              >
                {student.isSelected ? "Xem kết quả học tập" : "Chọn học sinh này"}
              </Link>
            </article>
          ))}
        </section>
      )}
    </section>
  );
}
