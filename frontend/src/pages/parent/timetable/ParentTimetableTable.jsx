import { TIMETABLE_DAYS, TIMETABLE_PERIODS } from "./timetableHelpers";

export default function ParentTimetableTable({ slots }) {
  return (
    <div
      role="region"
      aria-label="Lưới thời khóa biểu"
      tabIndex={0}
      className="min-w-0 w-full max-h-96 overflow-auto rounded-md border border-border-strong focus-visible:outline-2 focus-visible:outline-primary-navy"
    >
      <table className="w-full min-w-[1320px] table-fixed border-separate border-spacing-0 text-left text-body-md">
        <caption className="sr-only">Thời khóa biểu theo tiết và thứ</caption>
        <colgroup>
          <col className="w-20" />
          {TIMETABLE_DAYS.map((day) => (
            <col key={day} />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-20 bg-soft-blue">
          <tr>
            <th
              id="timetable-period"
              scope="col"
              className="md:sticky md:left-0 md:z-30 bg-soft-blue text-body-strong text-center px-3 py-3.5 border-b border-r border-border-strong"
            >
              Tiết
            </th>
            {TIMETABLE_DAYS.map((day) => (
              <th
                id={`timetable-day-${day}`}
                key={day}
                scope="col"
                className="bg-soft-blue text-body-strong px-3 py-3.5 sm:px-5 border-b border-r last:border-r-0 border-border-strong"
              >
                Thứ {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIMETABLE_PERIODS.map((period) => (
            <tr key={period}>
              <th
                id={`timetable-period-${period}`}
                scope="row"
                className="md:sticky md:left-0 md:z-10 bg-background text-center text-body-strong tabular-nums px-3 py-2.5 border-b border-r border-border-strong"
              >
                {period}
              </th>
              {TIMETABLE_DAYS.map((day) => {
                const lessons = slots.get(`${day}:${period}`) || [];
                return (
                  <td
                    key={day}
                    headers={`timetable-day-${day} timetable-period-${period}`}
                    className="h-20 align-top px-3 py-2.5 sm:px-5 sm:py-3.5 border-b border-border border-r border-r-border-strong last:border-r-0 break-words"
                  >
                    {lessons.length ? (
                      <div className="flex flex-col gap-3">
                        {lessons.map((lesson, index) => (
                          <div key={`${lesson.subject.id}:${index}`} className="flex flex-col gap-1">
                            <p className="text-body-strong text-text-primary">{lesson.subject.name}</p>
                            <p className="text-body-md text-text-secondary">{lesson.room || "—"}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-body-md text-text-secondary">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
