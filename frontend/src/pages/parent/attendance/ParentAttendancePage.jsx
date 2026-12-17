import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import { getValidId } from "../../../utils/id";
import { getStudentAttendance } from "../../../services/parentAttendanceService";
import {
  ATTENDANCE_OPTIONS,
  filterAttendance,
  getAttendanceError,
  prepareAttendance,
} from "./attendanceHelpers";
import ParentAttendanceView from "./ParentAttendanceView";

export default function ParentAttendancePage() {
  const context = useOutletContext();
  return <ParentAttendanceContent key={context.selectedStudent?.id || "none"} context={context} />;
}

function ParentAttendanceContent({ context }) {
  const { students, selectedStudent, onSelectStudent, onSwitchAccount } = context;
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const studentId = getValidId(selectedStudent?.id);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [state, setState] = useState({ items: [], loading: Boolean(studentId), initial: true, error: null });
  const hasLoadedOnceRef = useRef(false);
  const mountedRef = useRef(false);
  const requestRef = useRef(null);
  const sequenceRef = useRef(0);

  const refresh = useCallback(async () => {
    const sequence = ++sequenceRef.current;
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    await Promise.resolve();
    if (controller.signal.aborted || !mountedRef.current || !studentId || sequence !== sequenceRef.current)
      return;
    const initial = !hasLoadedOnceRef.current;
    setState((previous) => ({ ...previous, loading: true, initial, error: null }));
    try {
      const items = prepareAttendance(await getStudentAttendance(studentId, { signal: controller.signal }));
      if (controller.signal.aborted || sequence !== sequenceRef.current) return;
      hasLoadedOnceRef.current = true;
      setState({ items, loading: false, initial: false, error: null });
    } catch (error) {
      if (controller.signal.aborted || sequence !== sequenceRef.current) return;
      const pageError = getAttendanceError(error);
      if (pageError.kind === "unauthorized") clearSession(true);
      else setState((previous) => ({ ...previous, loading: false, error: pageError }));
    }
  }, [studentId, clearSession]);

  useEffect(() => {
    mountedRef.current = true;
    if (!studentId)
      return () => {
        mountedRef.current = false;
      };
    refresh();
    function syncVisiblePage() {
      if (document.visibilityState === "visible") refresh();
    }
    const interval = window.setInterval(syncVisiblePage, 30000);
    window.addEventListener("focus", syncVisiblePage);
    document.addEventListener("visibilitychange", syncVisiblePage);
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", syncVisiblePage);
      document.removeEventListener("visibilitychange", syncVisiblePage);
    };
  }, [studentId, refresh]);

  const rows = useMemo(() => filterAttendance(state.items, query, status), [state.items, query, status]);
  const studentOptions = students.map((student) => ({
    value: student.id,
    label: student.fullName,
    sublabel: [student.studentCode, student.className].filter(Boolean).join(" · "),
  }));
  const initials =
    selectedStudent?.fullName
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "HS";

  function onStudentChange(rawId) {
    const id = getValidId(rawId);
    if (id && students.some((student) => student.id === id)) onSelectStudent(id);
  }

  function onStatusChange(value) {
    if (ATTENDANCE_OPTIONS.some((option) => option.value === value)) setStatus(value);
  }

  return (
    <ParentAttendanceView
      selectedStudent={selectedStudent}
      studentOptions={studentOptions}
      initials={initials}
      userName={user?.fullName || "Phụ huynh"}
      query={query}
      status={status}
      rows={rows}
      hasRecords={state.items.length > 0}
      hasFilters={Boolean(query.trim() || status)}
      error={state.error}
      isInitialLoading={state.loading && state.initial}
      isRefetching={state.loading && !state.initial}
      onStudentChange={onStudentChange}
      onSearchInput={setQuery}
      onStatusChange={onStatusChange}
      onResetFilters={() => {
        setQuery("");
        setStatus("");
      }}
      onRetry={refresh}
      onGoHome={() => navigate("/parent/students")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
