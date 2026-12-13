import { useEffect, useMemo, useRef, useState } from "react";
import {
  useBlocker,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../../app/AuthContext";
import { groupAssignmentsByClass } from "../../utils/assignmentUtils";
import { ATTENDANCE_STATUSES } from "../../constants/attendance";
import {
  attendanceMap,
  latestSchoolDay,
  remainingAttendanceDrafts,
  todayInVietnam,
  validateAttendanceDate,
} from "../../utils/attendanceUtils";
import { getClassStudents } from "../../services/classroomService";
import {
  getClassAttendance,
  saveClassAttendance,
} from "../../services/attendanceService";
import { useAcademicQuery } from "../../features/academic/useAcademicQuery";
import TeacherAttendanceView, {
  AttendanceEditorView,
} from "./TeacherAttendanceView";

async function loadAttendance({ classId, date }, { signal }) {
  const [roster, attendance] = await Promise.all([
    getClassStudents(classId, { signal }),
    getClassAttendance(classId, date, { signal }),
  ]);
  if (
    String(attendance.classId) !== classId ||
    attendance.date !== date ||
    !Array.isArray(attendance.items)
  )
    throw new Error("Phản hồi điểm danh không khớp lớp/ngày.");
  return { students: roster.items, attendance: attendance.items };
}

export default function TeacherAttendancePage() {
  const { assignments = [], selectedClass, onReload } = useOutletContext();
  const { user, logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const classes = useMemo(
    () =>
      groupAssignmentsByClass(assignments).filter((item) => item.isHomeroom),
    [assignments],
  );
  const classId =
    params.get("classId") ||
    (selectedClass?.isHomeroom ? selectedClass.classId : classes[0]?.classId) ||
    "";
  const date = params.get("date") || latestSchoolDay();
  const selected = classes.find((item) => item.classId === classId);
  const [busy, setBusy] = useState(false);
  const [validation, setValidation] = useState("");
  const [dateDraft, setDateDraft] = useState({ context: date, value: date });
  const [pendingAction, setPendingAction] = useState(null);
  const [logoutError, setLogoutError] = useState("");
  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const discardRef = useRef(null);
  const blocker = useBlocker(() => dirtyRef.current || savingRef.current);

  useEffect(() => {
    if (blocker.state === "blocked" && savingRef.current) blocker.reset();
  }, [blocker]);

  useEffect(() => {
    const beforeUnload = (event) => {
      if (dirtyRef.current || savingRef.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const beforeLogout = (event) => {
      if (!dirtyRef.current && !savingRef.current) return;
      event.preventDefault();
      if (savingRef.current) return;
      setPendingAction(() => async () => {
        try {
          await logout();
          navigate("/login");
        } catch (error) {
          setLogoutError(
            error.message || "Chưa đăng xuất được. Vui lòng thử lại.",
          );
        }
      });
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("academic:before-logout", beforeLogout);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("academic:before-logout", beforeLogout);
    };
  }, [logout, navigate]);

  function selectContext(field, value) {
    if (savingRef.current) return;
    if (field === "date") {
      setDateDraft({ context: date, value });
      const error = validateAttendanceDate(value);
      setValidation(error);
      if (error) return;
    }
    const next = new URLSearchParams(params);
    next.set("classId", field === "classId" ? value : classId);
    next.set("date", field === "date" ? value : date);
    next.delete("subjectId");
    setParams(next);
  }
  function continueEditing() {
    setDateDraft({ context: date, value: date });
    setPendingAction(null);
    if (blocker.state === "blocked") blocker.reset();
  }
  function discardAndContinue() {
    if (savingRef.current) return;
    discardRef.current?.();
    const action = pendingAction;
    setPendingAction(null);
    if (blocker.state === "blocked") blocker.proceed();
    else action?.();
  }
  function reloadAccess() {
    if (savingRef.current) return;
    discardRef.current?.();
    onReload();
    navigate("/teacher/classes");
  }
  return (
    <TeacherAttendanceView
      user={user}
      classes={classes}
      selected={selected}
      classId={classId}
      date={date}
      inputDate={dateDraft.context === date ? dateDraft.value : date}
      today={todayInVietnam()}
      busy={busy}
      validation={validation || validateAttendanceDate(date)}
      dateInvalid={Boolean(validateAttendanceDate(date))}
      logoutError={logoutError}
      onSelectContext={selectContext}
      onReload={onReload}
      onGoHome={() => navigate("/teacher/classes")}
      onSwitchAccount={async () => {
        try {
          await logout();
          navigate("/login");
        } catch (error) {
          setLogoutError(error.message || "Chưa đăng xuất được.");
        }
      }}
      isModalOpen={Boolean(pendingAction) || blocker.state === "blocked"}
      onContinue={continueEditing}
      onDiscard={discardAndContinue}
      Editor={AttendanceEditorPage}
      editorProps={{
        classId,
        date,
        invalidDateFilter: Boolean(validation || validateAttendanceDate(date)),
        onSavingChange: setBusy,
        dirtyRef,
        savingRef,
        discardRef,
        onAccessLost: reloadAccess,
        requestDiscard: () => setPendingAction(() => () => {}),
      }}
    />
  );
}

function AttendanceEditorPage(props) {
  const query = useAcademicQuery(loadAttendance, {
    classId: props.classId,
    date: props.date,
  });
  return (
    <AttendanceEditorView
      query={query}
      onAccessLost={props.onAccessLost}
      Editor={AttendanceEditorState}
      editorProps={props}
    />
  );
}

export function AttendanceEditorState({
  classId,
  date,
  invalidDateFilter,
  dirtyRef,
  savingRef,
  discardRef,
  onAccessLost,
  requestDiscard,
  onSavingChange,
  data,
}) {
  const { clearSession } = useAuth();
  const [baseline, setBaseline] = useState(() =>
    attendanceMap(data.attendance),
  );
  const [drafts, setDrafts] = useState({});
  const [busy, setLocalBusy] = useState(false);
  function setBusy(value) {
    setLocalBusy(value);
    onSavingChange(value);
  }
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [needsReconcile, setNeedsReconcile] = useState(false);
  const active = useRef(true);
  const getController = useRef(null);
  const pending = Object.keys(drafts).length;
  useEffect(() => {
    active.current = true;
    discardRef.current = () => {
      setDrafts({});
      setMessage("");
      setError(null);
      dirtyRef.current = false;
    };
    return () => {
      active.current = false;
      getController.current?.abort();
      dirtyRef.current = false;
      savingRef.current = false;
      discardRef.current = null;
    };
  }, [dirtyRef, savingRef, discardRef]);

  function edit(id, status) {
    const next = { ...drafts };
    if (status === (baseline[id] || "")) delete next[id];
    else next[id] = status;
    setDrafts(next);
    dirtyRef.current = Object.keys(next).length > 0;
    setError(null);
    setMessage("");
  }
  function fillUnrecorded() {
    const next = { ...drafts };
    for (const student of data.students)
      if (!(next[student.id] ?? baseline[student.id]))
        next[student.id] = "PRESENT";
    setDrafts(next);
    dirtyRef.current = Object.keys(next).length > 0;
    setError(null);
    setMessage("");
  }
  function handleError(err) {
    if (!active.current || err.name === "AbortError") return;
    if (err.code === "UNAUTHENTICATED" || err.status === 401) {
      clearSession();
      return;
    }
    setError(err);
    if (![400, 403, 404].includes(err.status)) setNeedsReconcile(true);
  }
  async function readLatest() {
    getController.current?.abort();
    const controller = new AbortController();
    getController.current = controller;
    const result = await getClassAttendance(classId, date, {
      signal: controller.signal,
    });
    if (
      String(result.classId) !== classId ||
      result.date !== date ||
      !Array.isArray(result.items)
    )
      throw new Error("Không xác nhận được dữ liệu đúng lớp/ngày.");
    return attendanceMap(result.items);
  }
  async function reconcile() {
    if (savingRef.current) return;
    savingRef.current = true;
    setBusy(true);
    try {
      const latest = await readLatest();
      if (!active.current) return;
      const remaining = remainingAttendanceDrafts(drafts, latest);
      setBaseline(latest);
      setDrafts(remaining);
      dirtyRef.current = Object.keys(remaining).length > 0;
      setNeedsReconcile(false);
      setError(null);
      setMessage(
        `Đã đối chiếu với máy chủ. Còn ${Object.keys(remaining).length} học sinh chưa lưu.`,
      );
    } catch (err) {
      handleError(err);
    } finally {
      savingRef.current = false;
      if (active.current) setBusy(false);
    }
  }
  async function save() {
    if (invalidDateFilter) return;
    if (savingRef.current || needsReconcile || !pending) return;
    if (validateAttendanceDate(date)) {
      setError({ status: 400, message: validateAttendanceDate(date) });
      return;
    }
    const ids = new Set(data.students.map((student) => String(student.id)));
    const items = Object.entries(drafts).map(([studentId, status]) => ({
      studentId,
      status,
    }));
    if (
      items.some(
        (item) =>
          !ids.has(item.studentId) ||
          !ATTENDANCE_STATUSES.includes(item.status),
      )
    ) {
      setError({
        status: 400,
        message:
          "Chọn trạng thái hợp lệ cho tất cả học sinh đã thay đổi. Không thể xóa điểm danh bằng ô trống.",
      });
      return;
    }
    savingRef.current = true;
    setBusy(true);
    setError(null);
    setMessage("");
    try {
      const result = await saveClassAttendance(classId, { date, items });
      if (result.date !== date || result.updatedCount !== items.length)
        throw new Error(
          "Chưa xác nhận được kết quả lưu. Hãy đối chiếu trước khi gửi lại.",
        );
      const latest = await readLatest();
      if (!active.current) return;
      const remaining = remainingAttendanceDrafts(drafts, latest);
      setBaseline(latest);
      setDrafts(remaining);
      dirtyRef.current = Object.keys(remaining).length > 0;
      setMessage(`Đã lưu điểm danh ${result.updatedCount} học sinh.`);
      setNeedsReconcile(Object.keys(remaining).length > 0);
    } catch (err) {
      handleError(err);
    } finally {
      savingRef.current = false;
      if (active.current) setBusy(false);
    }
  }
  return (
    <AttendanceEditorView
      data={data}
      baseline={baseline}
      drafts={drafts}
      pending={pending}
      busy={busy}
      recordDate={date}
      invalidDateFilter={invalidDateFilter}
      error={error}
      message={message}
      needsReconcile={needsReconcile}
      onEdit={edit}
      onFillUnrecorded={fillUnrecorded}
      onDiscard={requestDiscard}
      onSave={save}
      onReconcile={reconcile}
      onAccessLost={onAccessLost}
    />
  );
}
