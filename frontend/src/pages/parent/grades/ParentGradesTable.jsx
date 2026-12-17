import { SCORE_TYPES, SCORE_TYPE_LABELS } from "../../../constants/academicConstants";
import { formatParentScore } from "./gradeHelpers";

export default function ParentGradesTable({ rows }) {
  return (
    <div
      role="region"
      aria-label="Bảng điểm thành phần"
      tabIndex={0}
      className="min-w-0 w-full overflow-x-auto rounded-md border border-border-strong bg-surface focus-visible:outline-2 focus-visible:outline-primary-navy"
    >
      <table className="w-full min-w-[640px] table-fixed text-left border-collapse text-body-md">
        <caption className="sr-only">Bảng điểm theo môn học</caption>
        <colgroup>
          <col className="w-56 sm:w-72" />
          {SCORE_TYPES.map((type) => (
            <col key={type} />
          ))}
        </colgroup>
        <thead className="bg-soft-blue border-b border-border-strong">
          <tr>
            <th
              scope="col"
              className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong bg-soft-blue md:sticky md:left-0 md:z-10"
            >
              Môn học
            </th>
            {SCORE_TYPES.map((type) => (
              <th
                key={type}
                scope="col"
                className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong text-right whitespace-nowrap"
              >
                {type.startsWith("TX") ? type : SCORE_TYPE_LABELS[type]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.subject.id} className="group hover:bg-background">
              <th
                scope="row"
                className="px-3 py-2.5 sm:px-5 sm:py-3.5 text-body-strong break-words bg-surface group-hover:bg-background md:sticky md:left-0 md:z-10"
              >
                {row.subject.name}
              </th>
              {SCORE_TYPES.map((type) => (
                <td
                  key={type}
                  className={`px-3 py-2.5 sm:px-5 sm:py-3.5 tabular-nums text-right ${type === "CK" ? "text-body-strong" : "text-body-md"} ${row.scores[type] == null ? "text-text-secondary" : "text-text-primary"}`}
                >
                  {formatParentScore(row.scores[type])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
