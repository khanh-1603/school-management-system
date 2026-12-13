import {
  SCORE_TYPES as TYPES,
  SCORE_TYPE_LABELS,
} from "../../constants/academicConstants.js";
export const SCORE_TYPES = TYPES.map((value) => ({
  value,
  label: SCORE_TYPE_LABELS[value],
}));

export function validateSchoolYear(value, required = false) {
  if (!value) return required ? "Vui lòng nhập năm học." : "";
  return /^\d{4}-\d{4}$/.test(value)
    ? ""
    : "Năm học có dạng YYYY-YYYY, ví dụ 2026-2027.";
}

export function displayScore(value) {
  return value === null || value === undefined
    ? "—"
    : new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(
        value,
      );
}
