import AcademicEmpty from "../../features/academic/AcademicEmpty";

import { Link } from "react-router-dom";
import AcademicLayout from "../../features/academic/AcademicLayout";
import QueryState from "../../features/academic/QueryState";


export function StudentsView({
  studentId,
  selected,
  students,
  items,
  dateLabel,
  refreshAccess,
  onSelectStudent,
  view,
  StudentRecords,
}) {
  return (
    <AcademicLayout
      home="/parent/students"
      section="Học sinh liên kết"
      title={
        studentId
          ? selected?.fullName || "Thông tin học sinh"
          : "Học sinh liên kết"
      }
      description={
        studentId
          ? "Theo dõi kết quả học tập và lịch học của con."
          : "Chọn con để xem bảng điểm và thời khóa biểu từ nhà trường."
      }
    >
      <QueryState {...students}>
        {items.length === 0 ? (
          <AcademicEmpty
            title="Chưa có học sinh liên kết"
            description="Vui lòng liên hệ nhà trường để liên kết tài khoản với hồ sơ của con."
            onReload={students.retry}
          />
        ) : !studentId ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <p className="text-text-secondary text-body-md">
                {items.length} học sinh đã liên kết
              </p>
              <button
                className="h-11 px-5 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                onClick={students.retry}
              >
                Tải lại danh sách
              </button>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 list-none p-0 [&>li]:bg-surface [&>li]:border [&>li]:border-border [&>li]:rounded-xl [&>li]:p-6 [&_dl]:flex [&_dl]:gap-6 [&_dl]:my-4 [&_dt]:text-text-secondary [&_dd]:font-body [&_dd]:text-body-md">
              {items.map((student) => (
                <li key={student.id}>
                  <h2 className="text-headline-md font-semibold mb-3">{student.fullName}</h2>
                  <p className="text-text-secondary text-body-md">
                    Mã học sinh: {student.studentCode}
                  </p>
                  <dl>
                    <div>
                      <dt>Lớp</dt>
                      <dd>{student.class?.name || "Chưa cập nhật"}</dd>
                    </div>
                    <div>
                      <dt>Ngày sinh</dt>
                      <dd>{dateLabel(student.dateOfBirth)}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-2 items-center">
                    <Link
                      className="h-11 px-5 rounded-lg bg-primary-blue text-on-primary-blue border border-border-strong hover:bg-primary-blue-hover inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer  bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue border-primary-blue"
                      to={`/parent/grades?studentId=${student.id}`}
                    >
                      Xem điểm
                    </Link>
                    <Link
                      className="h-11 px-5 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer "
                      to={`/parent/timetable?studentId=${student.id}`}
                    >
                      Lịch học
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : !selected ? (
          <div
            role="alert"
            className="bg-danger-soft border border-danger/30 text-on-danger-soft rounded-md px-4 py-3 my-4 break-words"
          >
            <h2 className="text-headline-md font-semibold mb-3">Học sinh không còn trong danh sách liên kết</h2>
            <p>Không thể truy cập hồ sơ này bằng tài khoản hiện tại.</p>
            <button
              className="h-11 px-5 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              onClick={refreshAccess}
            >
              Tải lại học sinh liên kết
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <Link to="/parent/students">Về danh sách học sinh</Link>
              <label className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium">
                <span>Chọn con</span>
                <select
                  aria-label="Chọn con"
                  className="truncate whitespace-nowrap overflow-hidden h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
                  value={studentId}
                  onChange={(event) => onSelectStudent(event.target.value)}
                >
                  {items.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.fullName}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <dl className="flex flex-wrap gap-6 [&_dt]:text-text-secondary [&_dd]:font-body [&_dd]:text-body-md [&_dd]:mt-1">
              <div>
                <dt>Mã học sinh</dt>
                <dd>{selected.studentCode}</dd>
              </div>
              <div>
                <dt>Lớp</dt>
                <dd>{selected.class?.name || "Chưa cập nhật"}</dd>
              </div>
              <div>
                <dt>Ngày sinh</dt>
                <dd>{dateLabel(selected.dateOfBirth)}</dd>
              </div>
            </dl>

            <StudentRecords
              key={`${studentId}:${view}`}
              student={selected}
              view={view}
              onAccessLost={refreshAccess}
            />
          </>
        )}
      </QueryState>
    </AcademicLayout>
  );
}
