import { useCallback, useEffect, useRef, useState } from "react";
import { getStudentTimetable } from "../../../services/parentAcademicService";
import {
  getTimetableError,
  latestTimetableFilters,
  timetableYears,
  validTimetableFilters,
  validateTimetableItems,
} from "./timetableHelpers";

export function useParentTimetableData({ studentId, filters, onResolveFilters, clearSession }) {
  const [state, setState] = useState({
    items: [],
    years: validTimetableFilters(filters) ? [filters.schoolYear] : [],
    loading: Boolean(studentId),
    initial: true,
    error: null,
    key: "",
  });
  const catalogRef = useRef(null);
  const hasLoadedOnceRef = useRef(false);
  const requestRef = useRef(null);
  const mountedRef = useRef(false);
  const sequenceRef = useRef(0);
  const filterKey = `${filters.schoolYear}:${filters.term}`;

  const refresh = useCallback(
    async ({ reloadCatalog = false } = {}) => {
      const sequence = ++sequenceRef.current;
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
      await Promise.resolve();
      if (controller.signal.aborted || !mountedRef.current || !studentId || sequence !== sequenceRef.current)
        return;
      const initial = !hasLoadedOnceRef.current;
      setState((previous) => ({ ...previous, loading: true, initial, error: null }));
      try {
        let catalog = catalogRef.current;
        if (reloadCatalog || catalog === null) {
          const response = await getStudentTimetable({ studentId }, { signal });
          if (controller.signal.aborted || sequence !== sequenceRef.current) return;
          catalog = validateTimetableItems(response.items);
          catalogRef.current = catalog;
        }
        const current = { schoolYear: filters.schoolYear, term: filters.term };
        const years = timetableYears(catalog, current.schoolYear);
        if (!validTimetableFilters(current)) {
          const latest = latestTimetableFilters(catalog);
          if (latest) {
          setState((previous) => ({ ...previous, years }));
            onResolveFilters(latest);
            return;
          }
          hasLoadedOnceRef.current = true;
          setState({ items: [], years, loading: false, initial: false, error: null, key: "" });
          return;
        }
        const response = await getStudentTimetable({ studentId, ...current }, { signal });
        if (controller.signal.aborted || sequence !== sequenceRef.current) return;
        const items = validateTimetableItems(response.items).filter(
          (item) => item.schoolYear === current.schoolYear && item.term === current.term,
        );
        hasLoadedOnceRef.current = true;
        setState({
          items,
          years,
          loading: false,
          initial: false,
          error: null,
          key: `${current.schoolYear}:${current.term}`,
        });
      } catch (error) {
        if (controller.signal.aborted || sequence !== sequenceRef.current) return;
        const pageError = getTimetableError(error);
        if (pageError.kind === "unauthorized") clearSession(true);
        else setState((previous) => ({ ...previous, loading: false, error: pageError }));
      }
    },
    [studentId, filters.schoolYear, filters.term, onResolveFilters, clearSession],
  );

  useEffect(() => {
    mountedRef.current = true;
    if (!studentId)
      return () => {
        mountedRef.current = false;
      };
    refresh();
    function syncVisiblePage() {
      if (document.visibilityState === "visible") refresh({ reloadCatalog: true });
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

  const items = state.error && state.key !== filterKey ? [] : state.items;
  return {
    items,
    years: state.years,
    error: state.error,
    isInitialLoading: state.loading && state.initial,
    isRefetching: state.loading && !state.initial,
    onReload: () => refresh({ reloadCatalog: true }),
  };
}
