import AcademicEmpty from "../../features/academic/AcademicEmpty";
import { SCORE_TYPES, displayScore } from "../../features/academic/academic";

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
          aria-label="Môn học"
          className="truncate whitespace-nowrap overflow-hidden h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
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
