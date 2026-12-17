export default function ParentLeaveRequestFields({
  modal,
  student,
  readOnly,
  minFromDate,
  inputClass,
  onChange,
  onBlur,
}) {
  return (
    <>
      {" "}
      <label className="flex flex-col gap-1.5 text-body-strong">
        Học sinh
        <input
          readOnly
          value={`${student.fullName} · ${student.studentCode}`}
          className={`${inputClass} bg-background border-border-strong`}
        />
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: "fromDate", label: "Từ ngày", min: minFromDate },
          {
            key: "toDate",
            label: "Đến ngày",
            min: modal.draft.fromDate || minFromDate,
          },
        ].map((field) => (
          <div key={field.key} className="min-w-0 flex flex-col gap-1.5">
            <label htmlFor={`leave-${field.key}`} className="text-body-strong">
              {field.label}{" "}
              <span aria-hidden="true" className="text-danger-strong">
                *
              </span>
            </label>
            <input
              id={`leave-${field.key}`}
              type="date"
              required
              min={field.min}
              value={modal.draft[field.key]}
              disabled={readOnly}
              onChange={(event) => onChange(field.key, event.target.value)}
              onBlur={() => onBlur(field.key)}
              aria-invalid={Boolean(modal.errors[field.key])}
              aria-describedby={modal.errors[field.key] ? `leave-${field.key}-error` : undefined}
              className={`${inputClass} tabular-nums ${modal.errors[field.key] ? "border-2 border-danger bg-danger-soft/40" : "border-border-strong"}`}
            />
            {modal.errors[field.key] && (
              <p id={`leave-${field.key}-error`} className="text-body-md text-on-danger-soft">
                {modal.errors[field.key]}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="leave-reason" className="text-body-strong">
          Lý do xin nghỉ{" "}
          <span aria-hidden="true" className="text-danger-strong">
            *
          </span>
        </label>
        <textarea
          id="leave-reason"
          rows={4}
          required
          value={modal.draft.reason}
          disabled={readOnly}
          onChange={(event) => onChange("reason", event.target.value)}
          onBlur={() => onBlur("reason")}
          aria-invalid={Boolean(modal.errors.reason)}
          aria-describedby={`leave-reason-hint${modal.errors.reason ? " leave-reason-error" : ""}`}
          className={`min-w-0 w-full resize-y rounded border px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-primary-blue disabled:opacity-60 ${modal.errors.reason ? "border-2 border-danger bg-danger-soft/40" : "border-border-strong bg-surface"}`}
        />
        <div id="leave-reason-hint" className="flex justify-between gap-3 text-body-md text-text-secondary">
          <span>10–500 ký tự sau khi bỏ khoảng trắng đầu/cuối.</span>
          <span className={`shrink-0 tabular-nums ${modal.errors.reason ? "text-on-danger-soft" : ""}`}>
            {modal.draft.reason.length} / 500
          </span>
        </div>
        {modal.errors.reason && (
          <p id="leave-reason-error" className="text-body-md text-on-danger-soft">
            {modal.errors.reason}
          </p>
        )}
      </div>
    </>
  );
}
