import { VIETNAM_TIME_ZONE } from "./dateTime.js";
import { ATTENDANCE_STATUSES } from "../constants/attendance.js";

export function todayInVietnam(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VIETNAM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

export function validateAttendanceDate(value, today = todayInVietnam()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return "Chọn ngày hợp lệ.";
  const parsed = new Date(`${value}T12:00:00Z`);
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  )
    return "Ngày không hợp lệ.";
  if (value > today) return "Không điểm danh ngày tương lai.";
  if ([0, 6].includes(parsed.getUTCDay()))
    return "Chỉ điểm danh từ thứ Hai đến thứ Sáu.";
  return "";
}

export function latestSchoolDay(today = todayInVietnam()) {
  const day = new Date(`${today}T12:00:00Z`);
  while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

export function attendanceMap(items = []) {
  return Object.fromEntries(
    items
      .filter((item) => ATTENDANCE_STATUSES.includes(item.status))
      .map((item) => [String(item.studentId), item.status]),
  );
}

export function remainingAttendanceDrafts(drafts, latest) {
  return Object.fromEntries(
    Object.entries(drafts).filter(([id, status]) => latest[id] !== status),
  );
}
