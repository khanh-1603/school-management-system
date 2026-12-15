import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import { getClassStudents } from "../../../services/classroomService";
import {
  getClassAttendance,
  saveClassAttendance,
} from "../../../services/attendanceService";
import TeacherAttendanceView from "./TeacherAttendanceView";

function getTodayVietnamDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

function getDefaultAttendanceDate() {
  const date = getTodayVietnamDate();
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();

  if (weekday === 6) {
    const previous = new Date(`${date}T00:00:00Z`);
    previous.setUTCDate(previous.getUTCDate() - 1);
    return previous.toISOString().slice(0, 10);
  }

  if (weekday === 0) {
    const previous = new Date(`${date}T00:00:00Z`);
    previous.setUTCDate(previous.getUTCDate() - 2);
    return previous.toISOString().slice(0, 10);
  }

  return date;
}

function isValidAttendanceDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    return false;
  }

  const weekday = parsed.getUTCDay();
  return weekday >= 1 && weekday <= 5 && date <= getTodayVietnamDate();
}

function getPageError(error) {
  if (error?.status === 403 || error?.code === "FORBIDDEN") {
    return { kind: "forbidden", message: error.message };
  }

  if (error?.status === 404 || error?.code === "NOT_FOUND") {
    return { kind: "not_found", message: error.message };
  }

  return {
    kind: "network",
    message: error?.message || "Không thể tải dữ liệu điểm danh.",
  };
}

export default function TeacherAttendancePage() {
  const outlet = useOutletContext() || {};
  const {
    homeroomClasses = [],
    isLoadingClasses = false,
    onSelectClass,
    onReload,
    onSwitchAccount,
  } = outlet;

  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedClassId = searchParams.get("classId") || "";
  const selectedClass =
    homeroomClasses.find((item) => String(item.classId) === requestedClassId) ||
    homeroomClasses[0] ||
    null;

  const activeClassId = selectedClass?.classId || "";
  const [date, setDate] = useState(getDefaultAttendanceDate);
  const [students, setStudents] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [draftItems, setDraftItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (activeClassId && requestedClassId !== String(activeClassId)) {
      onSelectClass?.(String(activeClassId));
    }
  }, [activeClassId, requestedClassId, onSelectClass]);

  useEffect(() => {
    if (!activeClassId || !isValidAttendanceDate(date)) {
      setStudents([]);
      setSavedItems([]);
      setDraftItems([]);
      return undefined;
    }

    const controller = new AbortController();

    async function loadAttendance() {
      setIsLoading(true);
      setPageError(null);
      setSuccessMessage("");

      try {
        const [roster, attendance] = await Promise.all([
          getClassStudents(activeClassId, { signal: controller.signal }),
          getClassAttendance(activeClassId, date, {
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        const attendanceMap = new Map(
          attendance.items.map((item) => [
            String(item.studentId),
            item.status || null,
          ]),
        );

        const rows = roster.items.map((student) => ({
          studentId: String(student.id),
          fullName: student.fullName || "",
          studentCode: student.studentCode || "",
          status: attendanceMap.get(String(student.id)) ?? null,
        }));

        setStudents(rows);
        setSavedItems(rows);
        setDraftItems(rows);
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error?.name === "AbortError") return;

        if (error?.status === 401 || error?.code === "UNAUTHENTICATED") {
          clearSession();
          navigate("/login", { replace: true });
          return;
        }

        setStudents([]);
        setSavedItems([]);
        setDraftItems([]);
        setPageError(getPageError(error));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadAttendance();
    return () => controller.abort();
  }, [activeClassId, date, reloadTick, clearSession, navigate]);

  const isDirty = useMemo(
    () =>
      draftItems.some(
        (item, index) => item.status !== savedItems[index]?.status,
      ),
    [draftItems, savedItems],
  );

  const handleSelectClass = useCallback(
    (classId) => {
      onSelectClass?.(classId);
    },
    [onSelectClass],
  );

  const handleChangeDate = useCallback((nextDate) => {
    if (!isValidAttendanceDate(nextDate)) return;
    setDate(nextDate);
  }, []);

  const handleChangeStatus = useCallback((studentId, status) => {
    setDraftItems((current) =>
      current.map((item) =>
        item.studentId === String(studentId) ? { ...item, status } : item,
      ),
    );
  }, []);

  const handleSelectAllPresent = useCallback(() => {
    setDraftItems((current) =>
      current.map((item) => ({
        ...item,
        status: "PRESENT",
      })),
    );
  }, []);

  const handleCancel = useCallback(() => {
    setDraftItems(savedItems);
    setSuccessMessage("");
  }, [savedItems]);

  const handleReload = useCallback(() => {
    if (pageError?.kind === "forbidden" || pageError?.kind === "not_found") {
      onReload?.();
    }

    setReloadTick((current) => current + 1);
  }, [pageError, onReload]);

  const handleSave = useCallback(async () => {
    if (!activeClassId || isSaving || isLoading || !isDirty) return;

    if (draftItems.some((item) => !item.status)) {
      setPageError({
        kind: "validation",
        message: "Vui lòng chọn trạng thái cho tất cả học sinh trước khi lưu.",
      });
      return;
    }

    setIsSaving(true);
    setPageError(null);
    setSuccessMessage("");

    try {
      const result = await saveClassAttendance(activeClassId, {
        date,
        items: draftItems.map(({ studentId, status }) => ({
          studentId,
          status,
        })),
      });

      const updatedItems = draftItems.map((item) => ({ ...item }));

      setSavedItems(updatedItems);
      setDraftItems(updatedItems);

      setSuccessMessage(
        `Đã lưu điểm danh cho ${result.updatedCount} học sinh.`,
      );
    } catch (error) {
      if (error?.status === 401 || error?.code === "UNAUTHENTICATED") {
        clearSession();
        navigate("/login", { replace: true });
        return;
      }

      // Lỗi mạng hoặc timeout: kiểm tra lại dữ liệu trên máy chủ.
      if (error?.code === "NETWORK_ERROR" || error?.status == null) {
        try {
          const attendance = await getClassAttendance(activeClassId, date);

          const attendanceMap = new Map(
            attendance.items.map((item) => [
              String(item.studentId),
              item.status || null,
            ]),
          );

          const serverItems = draftItems.map((item) => ({
            ...item,
            status: attendanceMap.get(item.studentId) ?? null,
          }));

          const isSaved = serverItems.every(
            (item, index) => item.status === draftItems[index]?.status,
          );

          setSavedItems(serverItems);
          setDraftItems(serverItems);

          if (isSaved) {
            setPageError(null);
            setSuccessMessage(
              "Dữ liệu đã được máy chủ ghi nhận. Đã tải lại để xác minh.",
            );
          } else {
            setPageError({
              kind: "network",
              message:
                "Chưa xác minh được dữ liệu đã lưu. Danh sách đã được tải lại từ máy chủ; vui lòng kiểm tra trước khi thực hiện lại.",
            });
          }
        } catch (verifyError) {
          setPageError({
            kind: "network",
            message:
              "Không thể xác minh trạng thái lưu. Vui lòng tải lại dữ liệu trước khi thử lại.",
          });
        }

        return;
      }

      setPageError(getPageError(error));
    } finally {
      setIsSaving(false);
    }
  }, [
    activeClassId,
    date,
    draftItems,
    isDirty,
    isLoading,
    isSaving,
    clearSession,
    navigate,
  ]);

  return (
    <TeacherAttendanceView
      userName={user?.fullName || "Giáo viên"}
      availableClasses={homeroomClasses}
      selectedClass={selectedClass}
      activeClassId={activeClassId}
      date={date}
      students={draftItems}
      totalStudentsCount={students.length}
      isInitialLoading={
        isLoadingClasses || (isLoading && students.length === 0)
      }
      isRefetching={isLoading && students.length > 0}
      isSaving={isSaving}
      isDirty={isDirty}
      pageError={pageError}
      successMessage={successMessage}
      onSelectClass={handleSelectClass}
      onChangeDate={handleChangeDate}
      onChangeStatus={handleChangeStatus}
      onSelectAllPresent={handleSelectAllPresent}
      onCancel={handleCancel}
      onSave={handleSave}
      onReload={handleReload}
      onGoHome={() => navigate("/teacher/classes")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
