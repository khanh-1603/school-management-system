import ParentLeaveRequestFields from "./ParentLeaveRequestFields";
import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";
import { PRIMARY_BUTTON, SECONDARY_BUTTON, todayInVietnam } from "./leaveRequestHelpers";

export default function ParentLeaveRequestModal({
  modal,
  student,
  onClose,
  onChange,
  onBlur,
  onSubmit,
  onCheckResult,
}) {
  const dialogRef = useRef(null);
  const isEdit = Boolean(modal.record);
  const pending = Boolean(modal.pending);
  const readOnly = pending || modal.blocked || modal.uncertain;
  const today = todayInVietnam();
  const minFromDate = modal.record?.fromDate < today ? modal.record.fromDate : today;
  const inputClass =
    "min-w-0 w-full max-w-full h-control-height px-3 rounded border bg-surface text-body-md text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:opacity-60";

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialog.querySelector('input[type="date"]')?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit();
    dialogRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="leave-modal-title"
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.target === event.currentTarget &&
          (event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom)
        )
          onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl max-h-[85dvh] overflow-hidden rounded-md border border-border bg-surface p-0 text-text-primary shadow-xl backdrop:bg-text-primary/50"
    >
      <form noValidate onSubmit={handleSubmit} className="flex max-h-[85dvh] flex-col">
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-border p-3.5 sm:p-6">
          <h2 id="leave-modal-title" className="text-headline-md">
            {isEdit ? "Sửa đơn xin nghỉ" : "Tạo đơn xin nghỉ"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Đóng đơn xin nghỉ"
            className="w-10 h-10 shrink-0 rounded flex items-center justify-center hover:bg-soft-blue cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary-navy"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto flex flex-col gap-4 p-3.5 sm:p-6">
          {modal.message && (
            <div
              role="alert"
              className={`rounded border px-4 py-3 flex items-start gap-2 text-body-md ${modal.uncertain || modal.blocked ? "bg-warning-soft text-on-warning-soft border-warning/30" : "bg-danger-soft text-on-danger-soft border-danger/30"}`}
            >
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <p>{modal.message}</p>
            </div>
          )}
          <ParentLeaveRequestFields
            modal={modal}
            student={student}
            readOnly={readOnly}
            minFromDate={minFromDate}
            inputClass={inputClass}
            onChange={onChange}
            onBlur={onBlur}
          />
        </div>

        <div className="shrink-0 flex flex-wrap justify-end gap-3 border-t border-border p-3.5 sm:p-6">
          <button type="button" disabled={pending} onClick={onClose} className={SECONDARY_BUTTON}>
            Hủy
          </button>
          {modal.uncertain ? (
            <button type="button" disabled={pending} onClick={onCheckResult} className={PRIMARY_BUTTON}>
              {pending ? "Đang kiểm tra..." : "Kiểm tra kết quả gửi"}
            </button>
          ) : (
            <button type="submit" disabled={readOnly} className={PRIMARY_BUTTON}>
              {pending ? (isEdit ? "Đang lưu..." : "Đang gửi...") : isEdit ? "Lưu thay đổi" : "Gửi đơn"}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
