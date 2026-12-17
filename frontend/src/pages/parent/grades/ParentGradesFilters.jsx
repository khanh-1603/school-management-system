import SearchableSelect from "../../../components/SearchableSelect";
import { TERMS, TERM_LABELS } from "../../../constants/academicConstants";
import { FILTER_CONTROL } from "./gradeHelpers";

export default function ParentGradesFilters({
  filters,
  years,
  subjectOptions,
  subjectId,
  disabled,
  onYearChange,
  onTermChange,
  onSubjectChange,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="min-w-0 flex flex-col gap-1.5">
        <label htmlFor="parent-grades-year" className="text-body-strong">
          Năm học
        </label>
        <select
          id="parent-grades-year"
          value={filters.schoolYear}
          onChange={(event) => onYearChange(event.target.value)}
          disabled={disabled || years.length === 0}
          className={FILTER_CONTROL}
        >
          {years.length === 0 && <option value="">Chưa có năm học</option>}
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0 flex flex-col gap-1.5">
        <label htmlFor="parent-grades-term" className="text-body-strong">
          Học kỳ
        </label>
        <select
          id="parent-grades-term"
          value={filters.term}
          onChange={(event) => onTermChange(event.target.value)}
          disabled={disabled || !filters.term}
          className={FILTER_CONTROL}
        >
          {!filters.term && <option value="">Chưa có học kỳ</option>}
          {TERMS.map((term) => (
            <option key={term} value={term}>
              {TERM_LABELS[term]}
            </option>
          ))}
        </select>
      </div>
      <label className="min-w-0 flex flex-col gap-1.5">
        <span className="text-body-strong">Môn học</span>
        <SearchableSelect
          key={`${filters.schoolYear}:${filters.term}:${subjectId}`}
          options={subjectOptions}
          value={subjectId}
          onChange={onSubjectChange}
          emptyOptionLabel="Tất cả môn"
          disabled={disabled || subjectOptions.length === 0}
        />
      </label>
    </div>
  );
}
