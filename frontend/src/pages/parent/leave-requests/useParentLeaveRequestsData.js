import { useCallback, useEffect, useRef, useState } from "react";
import { getStudentLeaveRequests } from "../../../services/parentLeaveRequestService";
import { getLeaveError } from "./leaveRequestHelpers";

export function useParentLeaveRequestsData({ studentId, status, clearSession }) {
  const [state, setState] = useState({
    items: [],
    loading: Boolean(studentId),
    initial: true,
    error: null,
  });
  const hasLoadedOnceRef = useRef(false);
  const requestRef = useRef(null);
  const sequenceRef = useRef(0);
  const mountedRef = useRef(false);

  const refresh = useCallback(async () => {
    const sequence = ++sequenceRef.current;
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    await Promise.resolve();
    if (controller.signal.aborted || !mountedRef.current || sequence !== sequenceRef.current || !studentId)
      return null;
    const initial = !hasLoadedOnceRef.current;
    setState((previous) => ({
      ...previous,
      loading: true,
      initial,
      error: null,
    }));
    try {
      const items = await getStudentLeaveRequests(studentId, {
        status,
        signal: controller.signal,
      });
      if (controller.signal.aborted || sequence !== sequenceRef.current) return null;
      hasLoadedOnceRef.current = true;
      setState({ items, loading: false, initial: false, error: null });
      return items;
    } catch (error) {
      if (controller.signal.aborted || sequence !== sequenceRef.current) return null;
      const pageError = getLeaveError(error);
      if (pageError.kind === "unauthorized") clearSession(true);
      else
        setState((previous) => ({
          ...previous,
          loading: false,
          error: pageError,
        }));
      return null;
    }
  }, [studentId, status, clearSession]);

  useEffect(() => {
    mountedRef.current = true;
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
  }, [refresh]);

  return {
    items: state.items,
    error: state.error,
    refresh,
    isInitialLoading: state.loading && state.initial,
    isRefetching: state.loading && !state.initial,
  };
}
