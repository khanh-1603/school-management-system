import { useEffect, useRef, useState } from "react";
import {
  createParentLeaveRequest,
  getStudentLeaveRequests,
  updateParentLeaveRequest,
} from "../../../services/parentLeaveRequestService";
import {
  getFieldErrors,
  getLeaveError,
  createLeaveModal,
  isLeaveRequestLocked,
  getReconciliationResult,
  LOCKED_MESSAGE,
  validateLeaveDraft,
  validationMessage,
} from "./leaveRequestHelpers";

export function useParentLeaveRequestActions({ studentId, items, refresh, clearSession, onSuccess }) {
  const [modal, setModal] = useState(null);
  const [accessError, setAccessError] = useState(null);
  const busyRef = useRef(false);
  const aliveRef = useRef(false);
  const attemptRef = useRef(null);
  const checkRef = useRef(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      checkRef.current?.abort();
    };
  }, []);

  function patchModal(patch) {
    if (aliveRef.current) setModal((current) => (current ? { ...current, ...patch } : null));
  }

  function openModal(record = null) {
    if (!studentId || busyRef.current || (record && record.status !== "PENDING")) return;
    setModal(createLeaveModal(record));
  }

  function onCloseModal() {
    if (!busyRef.current) setModal(null);
  }

  function onFieldChange(field, value) {
    setModal((current) => {
      if (!current || current.pending || current.blocked || current.uncertain) return current;
      const draft = { ...current.draft, [field]: value };
      const checked = validateLeaveDraft(draft, current.record);
      const errors = Object.fromEntries(Object.entries(current.errors).filter(([key]) => checked[key]));
      return { ...current, draft, errors, message: "" };
    });
  }

  function onFieldBlur(field) {
    if (!modal || busyRef.current) return;
    const checked = validateLeaveDraft(modal.draft, modal.record);
    setModal((current) =>
      current
        ? {
            ...current,
            errors: { ...current.errors, [field]: checked[field] },
          }
        : null,
    );
  }

  function finish(message) {
    if (!aliveRef.current) return;
    setModal(null);
    onSuccess(message);
    refresh();
  }

  function handleAccessError(error) {
    if (error.kind === "unauthorized") {
      clearSession(true);
      return true;
    }
    if (["forbidden", "not_found"].includes(error.kind)) {
      setAccessError(error);
      setModal(null);
      return true;
    }
    return false;
  }

  async function onSubmitModal() {
    if (!modal || busyRef.current || modal.blocked || modal.uncertain) return;
    const errors = validateLeaveDraft(modal.draft, modal.record);
    if (Object.keys(errors).length) {
      patchModal({ errors, message: validationMessage(modal.draft, errors) });
      return;
    }
    if (modal.record && isLeaveRequestLocked(items, modal.record.id)) {
      patchModal({ blocked: true, message: LOCKED_MESSAGE });
      refresh();
      return;
    }
    busyRef.current = true;
    const draft = { ...modal.draft, reason: modal.draft.reason.trim() };
    attemptRef.current = { draft, record: modal.record };
    patchModal({ pending: "save", message: "", errors: {} });
    try {
      if (modal.record) await updateParentLeaveRequest(modal.record.id, draft);
      else await createParentLeaveRequest({ studentId, ...draft });
      finish(modal.record ? "Đã lưu thay đổi đơn xin nghỉ." : "Đã gửi đơn xin nghỉ.");
    } catch (error) {
      if (!aliveRef.current) return;
      const failure = getLeaveError(error);
      if (handleAccessError(failure)) return;
      if (failure.kind === "conflict") {
        patchModal({ blocked: true, message: LOCKED_MESSAGE });
        refresh();
      } else if (failure.kind === "validation") {
        patchModal({
          errors: getFieldErrors(error.fields),
          message: failure.message,
        });
        if (modal.record) {
          const latest = await refresh();
          if (latest && isLeaveRequestLocked(latest, modal.record.id)) {
            patchModal({ blocked: true, message: LOCKED_MESSAGE });
          }
        }
      } else {
        patchModal({
          uncertain: true,
          message:
            "Chưa xác định được kết quả gửi. Hãy kiểm tra danh sách trước khi gửi lại để tránh tạo đơn trùng.",
        });
      }
    } finally {
      busyRef.current = false;
      patchModal({ pending: null });
    }
  }

  async function onCheckResult() {
    if (busyRef.current || !modal?.uncertain || !attemptRef.current) return;
    busyRef.current = true;
    patchModal({ pending: "check" });
    const controller = new AbortController();
    checkRef.current = controller;
    try {
      const latest = await getStudentLeaveRequests(studentId, {
        signal: controller.signal,
      });
      if (!aliveRef.current || controller.signal.aborted) return;
      const result = getReconciliationResult(latest, attemptRef.current);
      if (result.found) finish(result.message);
      else {
        patchModal(result);
        if (result.blocked) refresh();
      }
    } catch (error) {
      if (!aliveRef.current || controller.signal.aborted) return;
      if (!handleAccessError(getLeaveError(error))) {
        patchModal({
          message: "Chưa kiểm tra được kết quả gửi. Vui lòng kiểm tra kết nối và thử kiểm tra lại.",
        });
      }
    } finally {
      busyRef.current = false;
      patchModal({ pending: null });
    }
  }

  return {
    modal,
    accessError,
    onOpenCreate: () => openModal(),
    onOpenEdit: openModal,
    onCloseModal,
    onFieldChange,
    onFieldBlur,
    onSubmitModal,
    onCheckResult,
  };
}
