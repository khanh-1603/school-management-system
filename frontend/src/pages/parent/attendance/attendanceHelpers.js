import { normalizeSearchText } from "../../../utils/searchText";

export const ATTENDANCE_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "PRESENT", label: "Có mặt" },
  { value: "EXCUSED", label: "Nghỉ có phép" },
  { value: "LATE", label: "Đi muộn" },
  { value: "UNEXCUSED", label: "Nghỉ không phép" },
];

const STATUS_STYLES = {
  PRESENT: "bg-success-soft text-on-success-soft border-success/25",
  EXCUSED: "bg-warning-soft text-on-warning-soft border-warning/30",
  LATE: "bg-warning-soft text-on-warning-soft border-warning/30",
  UNEXCUSED: "bg-danger-soft text-on-danger-soft border-danger/30",
};
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export const SECONDARY_BUTTON =
  "h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 text-body-strong inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy";
export const FILTER_CONTROL =
  "h-control-height w-full min-w-0 rounded border border-border-strong bg-surface text-body-md text-text-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary-navy focus:ring-0 disabled:opacity-60";

export function prepareAttendance(items) {
  return items
    .map((item) => {
      const date = new Date(`${item.date}T00:00:00Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== item.date) {
        throw new Error("Ngày điểm danh từ máy chủ không hợp lệ.");
      }
      const dateLabel = `${item.date.split("-").reverse().join("/")} · ${WEEKDAYS[date.getUTCDay()]}`;
      const statusLabel =
        ATTENDANCE_OPTIONS.find((option) => option.value === item.status && option.value)?.label ||
        "Chưa xác định";
      return {
        date: item.date,
        status: item.status,
        dateLabel,
        statusLabel,
        statusStyle: STATUS_STYLES[item.status] || "bg-background text-text-secondary border-border",
        searchText: normalizeSearchText(`${item.date} ${dateLabel} ${statusLabel}`),
      };
    })
    .sort((left, right) => right.date.localeCompare(left.date));
}

export function filterAttendance(items, query, status) {
  const keyword = normalizeSearchText(query);
  return items.filter(
    (item) => (!status || item.status === status) && (!keyword || item.searchText.includes(keyword)),
  );
}

export function getAttendanceError(error) {
  if (error?.status === 401 || error?.code === "UNAUTHENTICATED") return { kind: "unauthorized" };
  if (error?.status === 403 || error?.code === "FORBIDDEN") return { kind: "forbidden" };
  if (error?.status === 404 || error?.code === "NOT_FOUND") {
    return { kind: "not_found", message: "Không tìm thấy lịch sử điểm danh trong phạm vi truy cập." };
  }
  return { kind: "network" };
}
