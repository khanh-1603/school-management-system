import { SCORE_TYPES, SCORE_CONSTRAINTS, TERMS } from "../../../constants/academicConstants";
import { formatScoreValue, isValidSchoolYear, validateScoreInput } from "../../../utils/gradeUtils";
import { getValidId } from "../../../utils/id";

export const FILTER_CONTROL =
  "h-control-height w-full min-w-0 max-w-full truncate whitespace-nowrap overflow-hidden px-3 rounded border border-border-strong bg-surface text-body-md text-text-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary-navy focus:ring-0 disabled:opacity-60";
export const SECONDARY_BUTTON =
  "h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 text-body-strong inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy";
const scoreFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: SCORE_CONSTRAINTS.MAX_DECIMALS,
  useGrouping: false,
});
const subjectCollator = new Intl.Collator("vi");

export function validGradesFilters(filters) {
  return isValidSchoolYear(filters.schoolYear) && TERMS.includes(filters.term);
}

export function normalizeGradeItems(items) {
  const cells = new Set();
  return items.map((item) => {
    const subjectId = getValidId(item.subject?.id);
    const checked = validateScoreInput(item.score);
    const key = `${item.schoolYear}:${item.term}:${subjectId}:${item.scoreType}`;
    if (
      !subjectId ||
      typeof item.subject?.name !== "string" ||
      !item.subject.name.trim() ||
      !isValidSchoolYear(item.schoolYear) ||
      !TERMS.includes(item.term) ||
      !SCORE_TYPES.includes(item.scoreType) ||
      !checked.valid ||
      cells.has(key)
    ) {
      throw new Error("Dữ liệu bảng điểm từ máy chủ không hợp lệ.");
    }
    cells.add(key);
    return {
      ...item,
      subject: { ...item.subject, id: subjectId },
      score: checked.isEmpty ? null : checked.value,
    };
  });
}

export function gradesYears(items, selectedYear) {
  const years = new Set(items.map((item) => item.schoolYear));
  if (isValidSchoolYear(selectedYear)) years.add(selectedYear);
  return [...years].sort((left, right) => right.localeCompare(left));
}

export function latestGradesFilters(items) {
  const schoolYear = gradesYears(items)[0];
  if (!schoolYear) return null;
  const term = [...TERMS]
    .reverse()
    .find((value) => items.some((item) => item.schoolYear === schoolYear && item.term === value));
  return { schoolYear, term };
}

export function groupGrades(items) {
  const rows = new Map();
  for (const item of items) {
    if (!rows.has(item.subject.id)) rows.set(item.subject.id, { subject: item.subject, scores: {} });
    rows.get(item.subject.id).scores[item.scoreType] = item.score;
  }
  return [...rows.values()].sort((left, right) =>
    subjectCollator.compare(left.subject.name, right.subject.name),
  );
}

export function formatParentScore(score) {
  const value = formatScoreValue(score);
  return value === "—" ? value : scoreFormatter.format(Number(value));
}

export function getGradesError(error) {
  if (error?.status === 401 || error?.code === "UNAUTHENTICATED") return { kind: "unauthorized" };
  if (error?.status === 403 || error?.code === "FORBIDDEN") return { kind: "forbidden" };
  if (error?.status === 404 || error?.code === "NOT_FOUND")
    return { kind: "not_found", message: "Không tìm thấy bảng điểm trong phạm vi truy cập." };
  if (error?.status === 400 || error?.code === "VALIDATION_ERROR")
    return { kind: "validation", message: error.message || "Bộ lọc bảng điểm chưa hợp lệ." };
  return { kind: "network" };
}
