import QueryState from "../../features/academic/QueryState";
import { TERMS, TERM_LABELS } from "../../constants/academicConstants";

export function StudentRecordsView({
  view,
  apply,
  validation,
  draft,
  setDraft,
  onYearChange,
  onYearBlur,
  onClearFilters,
  query,
  denied,
  onAccessLost,
  GradeTable,
  filters,
  Timetable,
}) {
  return (
    <section className="min-w-0 bg-surface border border-border rounded-xl p-3.5 sm:p-6">
      <h2 className="text-headline-md font-semibold mb-3">{view === "grades" ? "Kết quả học tập" : "Lịch học trong học kỳ"}</h2>
      <form
        className="flex flex-wrap gap-4 items-end"
        onSubmit={apply}
        noValidate
      >
        <label className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium">
          <span>Năm học</span>
          <input
            className="truncate whitespace-nowrap overflow-hidden h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
            aria-invalid={Boolean(validation)}
            aria-describedby={validation ? "parent-filter-error" : undefined}
            placeholder="Tất cả năm học"
            onBlur={onYearBlur}
            disabled={query.loading || query.isRefetching}
            value={draft.schoolYear}
            onChange={(event) =>
              onYearChange(event.target.value)
            }
          />
        </label>
        <label className="grid gap-2 min-w-0 w-full md:w-auto md:min-w-36 [&>span]:text-label-md [&>span]:font-medium">
          <span>Học kỳ</span>
          <select
            aria-label="Học kỳ"
            className="truncate whitespace-nowrap overflow-hidden h-11 min-w-0 max-w-full px-3 rounded-lg bg-surface border border-border-strong text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:bg-background aria-invalid:border-danger"
            disabled={query.loading || query.isRefetching}
            value={draft.term}
            onChange={(event) =>
              setDraft({ ...draft, term: event.target.value })
            }
          >
            <option value="">Tất cả học kỳ</option>
            {TERMS.map((term) => <option key={term} value={term}>{TERM_LABELS[term]}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            type="submit"
            disabled={query.loading || query.isRefetching}
            className="h-11 px-5 rounded-lg bg-primary-blue text-on-primary-blue border border-border-strong hover:bg-primary-blue-hover inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue border-primary-blue"
          >
            Xem kết quả
          </button>
          <button
            className="h-11 px-5 rounded-lg bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            type="button"
            disabled={query.loading || query.isRefetching}
            onClick={onClearFilters}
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
            <Timetable items={query.data?.items || []} onReload={query.retry} />
          )}
        </QueryState>
      )}
    </section>
  );
}
