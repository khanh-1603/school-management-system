export const ATTENDANCE_OPTIONS = [
  { value: "PRESENT", label: "Có mặt" },
  { value: "EXCUSED", label: "Nghỉ có phép" },
  { value: "UNEXCUSED", label: "Nghỉ không phép" },
  { value: "LATE", label: "Đi muộn" },
];
export const ATTENDANCE_STATUSES = ATTENDANCE_OPTIONS.map((item) => item.value);
