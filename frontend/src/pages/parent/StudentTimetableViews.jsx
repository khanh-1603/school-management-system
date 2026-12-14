import AcademicEmpty from "../../features/academic/AcademicEmpty";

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
