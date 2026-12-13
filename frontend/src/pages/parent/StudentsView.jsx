import AcademicEmpty from "../../features/academic/AcademicEmpty";

import { Link } from "react-router-dom";
import AcademicLayout from "../../features/academic/AcademicLayout";
import QueryState from "../../features/academic/QueryState";

import { SCORE_TYPES, displayScore } from "../../features/academic/academic";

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
                  className="h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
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

export function StudentRecordsView({
  view,
  apply,
  validation,
  draft,
  setDraft,
  setFilters,
  setValidation,
  query,
  denied,
  onAccessLost,
  GradeTable,
  filters,
  Timetable,
}) {
  return (
    <section className="min-w-0 bg-surface border border-border rounded-xl p-4 md:p-6">
      <h2 className="text-headline-md font-semibold mb-3">{view === "grades" ? "Kết quả học tập" : "Lịch học trong học kỳ"}</h2>
      <form
        className="flex flex-wrap gap-4 items-end"
        onSubmit={apply}
        noValidate
      >
        <label className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium">
          <span>Năm học</span>
          <input
            className="h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
            aria-invalid={Boolean(validation)}
            aria-describedby={validation ? "parent-filter-error" : undefined}
            placeholder="Tất cả năm học"
            value={draft.schoolYear}
            onChange={(event) =>
              setDraft({ ...draft, schoolYear: event.target.value })
            }
          />
        </label>
        <label className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium">
          <span>Học kỳ</span>
          <select
            className="h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
            value={draft.term}
            onChange={(event) =>
              setDraft({ ...draft, term: event.target.value })
            }
          >
            <option value="">Tất cả học kỳ</option>
            <option value="HK1">Học kỳ 1</option>
            <option value="HK2">Học kỳ 2</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            type="submit"
            className="h-11 px-5 rounded-lg bg-primary-blue text-on-primary-blue border border-border-strong hover:bg-primary-blue-hover inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue border-primary-blue"
          >
            Xem kết quả
          </button>
          <button
            className="h-11 px-5 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            type="button"
            onClick={() => {
              setDraft({ schoolYear: "", term: "" });
              setFilters({ schoolYear: "", term: "" });
              setValidation("");
              query.retry();
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      </form>
      {validation && (
        <p
          id="parent-filter-error"
          className="bg-danger-soft border border-danger/30 text-on-danger-soft rounded-md px-4 py-3 my-4 break-words"
          role="alert"
        >
          {validation}
        </p>
      )}
      {denied ? (
        <QueryState error={query.error} onAccessLost={onAccessLost} />
      ) : (
        <QueryState {...query}>
          {view === "grades" ? (
            <GradeTable
              key={JSON.stringify(filters)}
              items={query.data?.items || []}
              onReload={query.retry}
            />
          ) : (
            <Timetable items={query.data?.items || []} />
          )}
        </QueryState>
      )}
    </section>
  );
}

export function GradeTableView({ onReload }) {
  return (
    <AcademicEmpty
      title="Chưa có điểm"
      description="Nhà trường chưa cập nhật điểm phù hợp với năm học và học kỳ đã chọn."
      onReload={onReload}
    />
  );
}

export function GradeTableView1({ subjectId, setSubjectId, subjects, rows }) {
  return (
    <>
      <label
        className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium"
        style={{ marginTop: 20, maxWidth: 300 }}
      >
        <span>Môn học</span>
        <select
          className="h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
          value={subjectId}
          onChange={(event) => setSubjectId(event.target.value)}
        >
          <option value="">Tất cả môn học</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
      </label>
      <div
        className="overflow-x-auto rounded-lg border border-border mt-4 [&_table]:w-full [&_table]:border-separate [&_table]:border-spacing-0 [&_table]:text-left [&_th]:bg-background [&_th]:text-text-secondary [&_th]:font-semibold [&_th]:text-base [&_td]:text-base [&_th]:p-3 [&_td]:p-3 [&_th]:border-b [&_td]:border-b [&_th]:border-border [&_td]:border-border [&_tr>:first-child]:sticky [&_tr>:first-child]:left-0 [&_tr>:first-child]:z-10 [&_tr>:first-child]:bg-surface [&_thead_tr>:first-child]:bg-background [&_td]:font-body [&_td]:text-body-md [&_td]:tabular-nums [&_caption]:text-left [&_caption]:p-3"
        role="region"
        aria-label="Bảng điểm theo môn"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th className="text-body-strong" scope="col">Môn học</th>
              <th className="text-body-strong" scope="col">Năm học / kỳ</th>
              {SCORE_TYPES.map((type) => (
                <th className="text-body-strong" key={type.value} scope="col">
                  {type.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...rows.entries()].map(([key, row]) => (
              <tr key={key}>
                <th className="text-body-strong" scope="row">{row.subject.name}</th>
                <td className="text-body-md">
                  {row.schoolYear}
                  <small>{row.term === "HK1" ? "Học kỳ 1" : "Học kỳ 2"}</small>
                </td>
                {SCORE_TYPES.map((type) => (
                  <td className="text-body-md" key={type.value}>
                    {displayScore(row.scores[type.value])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-text-secondary text-body-md" style={{ marginTop: 12 }}>
        Dấu — là điểm chưa được cập nhật.
      </p>
    </>
  );
}

export function TimetableView({ onReload }) {
  return (
    <AcademicEmpty
      title="Chưa có thời khóa biểu"
      description="Nhà trường chưa cập nhật lịch học phù hợp với bộ lọc này."
      onReload={onReload}
    />
  );
}

export function TimetableView1({ groups }) {
  return [...groups.entries()].map(([key, lessons]) => (
    <div
      key={key}
      className="overflow-x-auto rounded-lg border border-border mt-4 [&_table]:w-full [&_table]:border-separate [&_table]:border-spacing-0 [&_table]:text-left [&_th]:bg-background [&_th]:text-text-secondary [&_th]:font-semibold [&_th]:text-base [&_td]:text-base [&_th]:p-3 [&_td]:p-3 [&_th]:border-b [&_td]:border-b [&_th]:border-border [&_td]:border-border [&_tr>:first-child]:sticky [&_tr>:first-child]:left-0 [&_tr>:first-child]:z-10 [&_tr>:first-child]:bg-surface [&_thead_tr>:first-child]:bg-background [&_td]:font-body [&_td]:text-body-md [&_td]:tabular-nums [&_caption]:text-left [&_caption]:p-3"
      role="region"
      aria-label={`Thời khóa biểu ${key}`}
      tabIndex={0}
    >
      <table className="min-w-[740px] table-fixed [&_th:first-child]:w-16">
        <caption>
          {key.replace("HK1", "Học kỳ 1").replace("HK2", "Học kỳ 2")}
        </caption>
        <thead>
          <tr>
            <th className="text-body-strong" scope="col">Tiết</th>
            {[2, 3, 4, 5, 6].map((day) => (
              <th className="text-body-strong" scope="col" key={day}>
                Thứ {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 12 }, (_, index) => index + 1).map((period) => (
            <tr key={period}>
              <th className="text-body-strong" scope="row">{period}</th>
              {[2, 3, 4, 5, 6].map((day) => (
                <td className="text-body-md" key={day}>
                  {lessons
                    .filter(
                      (lesson) =>
                        lesson.weekday === day && lesson.period === period,
                    )
                    .map((lesson, index) => (
                      <div key={`${lesson.subject.id}:${index}`}>
                        <strong>{lesson.subject.name}</strong>
                        {lesson.room && <small>Phòng {lesson.room}</small>}
                      </div>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ));
}
