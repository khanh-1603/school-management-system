import { formatCurrentVietnamDate, formatUtcToVietnamDateTime } from "../../../utils/dateTime";

export const STATUS_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "PENDING", label: "Chờ duyệt" },
  { value: "APPROVED", label: "Đã duyệt" },
  { value: "REJECTED", label: "Từ chối" },
];

export const STATUS_STYLES = {
  PENDING: "bg-warning-soft text-on-warning-soft border-warning/30",
  APPROVED: "bg-success-soft text-on-success-soft border-success/25",
  REJECTED: "bg-danger-soft text-on-danger-soft border-danger/30",
};

export const PRIMARY_BUTTON =
  "h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy";
export const SECONDARY_BUTTON =
  "h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-navy";

export function formatLeaveDate(value) {
  return value ? String(value).split("-").reverse().join("/") : "Chưa cập nhật";
}

export function formatLeaveRange(fromDate, toDate) {
  return fromDate === toDate
    ? formatLeaveDate(fromDate)
    : `${formatLeaveDate(fromDate)} – ${formatLeaveDate(toDate)}`;
}

export function formatSentDate(value) {
  return formatUtcToVietnamDateTime(value).split(" ")[0];
}

export function todayInVietnam() {
  return formatCurrentVietnamDate(false).split("/").reverse().join("-");
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateLeaveDraft(draft, original) {
  const errors = {};
  if (!isValidDate(draft.fromDate)) errors.fromDate = "Vui lòng chọn ngày bắt đầu hợp lệ.";
  if (!isValidDate(draft.toDate)) errors.toDate = "Vui lòng chọn ngày kết thúc hợp lệ.";
  if (
    !errors.fromDate &&
    (!original || draft.fromDate !== original.fromDate) &&
    draft.fromDate < todayInVietnam()
  ) {
    errors.fromDate = "Ngày bắt đầu nghỉ không được ở trong quá khứ.";
  }
  if (!errors.fromDate && !errors.toDate && draft.toDate < draft.fromDate) {
    errors.toDate = "Đến ngày phải lớn hơn hoặc bằng Từ ngày.";
  }
  const length = draft.reason.trim().length;
  if (length < 10) errors.reason = "Cần ít nhất 10 ký tự (hiện tại quá ngắn).";
  if (length > 500) errors.reason = "Lý do không được vượt quá 500 ký tự.";
  return errors;
}

export function validationMessage(draft, errors) {
  if (!draft.fromDate || !draft.toDate) {
    return "Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc.";
  }
  return errors.reason ? "Lý do cần từ 10 đến 500 ký tự. Vui lòng kiểm tra lại." : Object.values(errors)[0];
}

export function getLeaveError(error) {
  if (error?.status === 401 || error?.code === "UNAUTHENTICATED") return { kind: "unauthorized" };
  if (error?.status === 403 || error?.code === "FORBIDDEN") return { kind: "forbidden" };
  if (error?.status === 404 || error?.code === "NOT_FOUND") {
    return {
      kind: "not_found",
      message: "Không tìm thấy đơn hoặc học sinh trong phạm vi truy cập.",
    };
  }
  if (error?.status === 409 || error?.code === "CONFLICT") return { kind: "conflict" };
  if (error?.status === 400 || error?.code === "VALIDATION_ERROR") {
    return {
      kind: "validation",
      message: error.message || "Dữ liệu đơn chưa hợp lệ.",
    };
  }
  return {
    kind: "network",
    message: error?.message || "Không thể kết nối tới máy chủ.",
  };
}

export function getFieldErrors(fields) {
  return Object.fromEntries(
    (Array.isArray(fields) ? fields : [])
      .filter((item) => ["fromDate", "toDate", "reason"].includes(item.field))
      .map((item) => [item.field, item.message]),
  );
}

export function sameLeaveContent(item, draft) {
  return (
    item.fromDate === draft.fromDate &&
    item.toDate === draft.toDate &&
    item.reason?.trim() === draft.reason.trim()
  );
}

export const LOCKED_MESSAGE = "Đơn này đã được giáo viên xử lý nên không thể chỉnh sửa.";

export function createLeaveModal(record) {
  return {
    record,
    draft: { fromDate: record?.fromDate || "", toDate: record?.toDate || "", reason: record?.reason || "" },
    errors: {},
    message: "",
    pending: null,
    blocked: false,
    uncertain: false,
  };
}

export function isLeaveRequestLocked(items, id) {
  return items.find((item) => item.id === id)?.status !== "PENDING";
}

export function getReconciliationResult(latest, { draft, record }) {
  const matched = latest.find((item) => (!record || item.id === record.id) && sameLeaveContent(item, draft));
  if (matched)
    return {
      found: true,
      message: record
        ? "Đã kiểm tra: nội dung thay đổi đã được lưu."
        : "Đã có đơn trùng thông tin vừa gửi. Vui lòng kiểm tra danh sách.",
    };
  if (record && isLeaveRequestLocked(latest, record.id)) {
    return { uncertain: false, blocked: true, message: LOCKED_MESSAGE };
  }
  return {
    uncertain: false,
    message:
      "Chưa thấy nội dung vừa gửi trong danh sách. Bạn có thể kiểm tra lại thông tin trước khi gửi lại.",
  };
}
