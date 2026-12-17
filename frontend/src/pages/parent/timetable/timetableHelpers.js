import { TERMS } from "../../../constants/academicConstants";
import { isValidSchoolYear } from "../../../utils/gradeUtils";

export const TIMETABLE_DAYS = [2, 3, 4, 5, 6];
export const TIMETABLE_PERIODS = Array.from({ length: 12 }, (_, index) => index + 1);
export const FILTER_CONTROL =
  "h-control-height w-full min-w-0 max-w-full truncate whitespace-nowrap overflow-hidden px-3 rounded border border-border-strong bg-surface text-body-md text-text-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary-navy focus:ring-0 disabled:opacity-60";
export const SECONDARY_BUTTON =
  "h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 text-body-strong inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy";

export function validTimetableFilters(filters) {
  return isValidSchoolYear(filters.schoolYear) && TERMS.includes(filters.term);
}

export function validateTimetableItems(items) {
  for (const item of items) {
    if (
      !TIMETABLE_DAYS.includes(item.weekday) ||
      !TIMETABLE_PERIODS.includes(item.period) ||
      !isValidSchoolYear(item.schoolYear) ||
      !TERMS.includes(item.term) ||
      typeof item.subject?.name !== "string" ||
      !item.subject.name.trim()
    ) {
      throw new Error("Dữ liệu thời khóa biểu từ máy chủ không hợp lệ.");
    }
  }
  return items;
}

export function timetableYears(items, selectedYear) {
  const years = new Set(items.map((item) => item.schoolYear));
  if (isValidSchoolYear(selectedYear)) years.add(selectedYear);
  return [...years].sort((left, right) => right.localeCompare(left));
}

export function latestTimetableFilters(items) {
  const schoolYear = timetableYears(items)[0];
  if (!schoolYear) return null;
  const term = [...TERMS]
    .reverse()
    .find((value) => items.some((item) => item.schoolYear === schoolYear && item.term === value));
  return { schoolYear, term };
}

export function groupTimetable(items) {
  const slots = new Map();
  for (const item of items) {
    const key = `${item.weekday}:${item.period}`;
    if (!slots.has(key)) slots.set(key, []);
    slots.get(key).push(item);
  }
  return slots;
}

export function getTimetableError(error) {
  if (error?.status === 401 || error?.code === "UNAUTHENTICATED") return { kind: "unauthorized" };
  if (error?.status === 403 || error?.code === "FORBIDDEN") return { kind: "forbidden" };
  if (error?.status === 404 || error?.code === "NOT_FOUND")
    return { kind: "not_found", message: "Không tìm thấy thời khóa biểu trong phạm vi truy cập." };
  if (error?.status === 400 || error?.code === "VALIDATION_ERROR")
    return { kind: "validation", message: error.message || "Bộ lọc thời khóa biểu chưa hợp lệ." };
  return { kind: "network" };
}
