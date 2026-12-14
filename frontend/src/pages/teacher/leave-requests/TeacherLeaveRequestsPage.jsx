import { useCallback, useEffect, useState } from "react";
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import {
  getClassLeaveRequests,
  updateLeaveRequestStatus,
} from "../../../services/leaveRequestService";
import TeacherLeaveRequestsView from "./TeacherLeaveRequestsView";

const FILTER_OPTIONS = [
  { value: "ALL", label: "Tất cả" },
  { value: "PENDING", label: "Chờ duyệt" },
  { value: "APPROVED", label: "Đã duyệt" },
  { value: "REJECTED", label: "Đã từ chối" },
];

function getPageError(error) {
  if (error?.status === 403 || error?.code === "FORBIDDEN") {
    return {
      kind: "forbidden",
      message: "Bạn không có quyền quản lý đơn xin nghỉ của lớp này.",
    };
  }

  if (error?.status === 404 || error?.code === "NOT_FOUND") {
    return {
      kind: "not_found",
      message: "Không tìm thấy lớp học hoặc đơn xin nghỉ.",
    };
  }

  if (error?.status === 409 || error?.code === "CONFLICT") {
    return {
      kind: "conflict",
      message: "Đơn đã được xử lý. Danh sách đã được tải lại.",
    };
  }

  if (error?.status === 400 || error?.code === "VALIDATION_ERROR") {
    return {
      kind: "validation",
      message: error.message || "Trạng thái yêu cầu không hợp lệ.",
    };
  }

  return {
    kind: "network",
    message: error?.message || "Không thể tải dữ liệu đơn xin nghỉ.",
  };
}

export default function TeacherLeaveRequestsPage() {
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

  const [filter, setFilter] = useState("ALL");
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [pageError, setPageError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (activeClassId && requestedClassId !== String(activeClassId)) {
      onSelectClass?.(String(activeClassId));
    }
  }, [activeClassId, requestedClassId, onSelectClass]);

  const loadLeaveRequests = useCallback(
    async (signal) => {
      if (!activeClassId) {
        setLeaveRequests([]);
        return;
      }

      setIsLoading(true);
      setPageError(null);

      try {
        const result = await getClassLeaveRequests(activeClassId, {
          status: filter === "ALL" ? undefined : filter,
          signal,
        });

        if (signal?.aborted) return;

        setLeaveRequests(result.items);
      } catch (error) {
        if (signal?.aborted || error?.name === "AbortError") return;

        if (error?.status === 401 || error?.code === "UNAUTHENTICATED") {
          clearSession();
          navigate("/login", { replace: true });
          return;
        }

        setLeaveRequests([]);
        setPageError(getPageError(error));
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [activeClassId, filter, clearSession, navigate],
  );

  useEffect(() => {
    const controller = new AbortController();

    loadLeaveRequests(controller.signal);

    return () => controller.abort();
  }, [loadLeaveRequests, reloadTick]);

  const handleSelectClass = useCallback(
    (classId) => {
      onSelectClass?.(classId);
    },
    [onSelectClass],
  );

  const handleChangeFilter = useCallback((nextFilter) => {
    if (!FILTER_OPTIONS.some((item) => item.value === nextFilter)) {
      return;
    }

    setFilter(nextFilter);
    setSuccessMessage("");
  }, []);

  const handleOpenConfirm = useCallback(
    (request, status) => {
      if (request.status !== "PENDING" || processingId) return;

      setConfirmAction({
        request,
        status,
      });
      setPageError(null);
    },
    [processingId],
  );

  const handleCloseConfirm = useCallback(() => {
    if (processingId) return;
    setConfirmAction(null);
  }, [processingId]);

  const handleConfirmAction = useCallback(async () => {
    if (!confirmAction || processingId) return;

    const { request, status } = confirmAction;

    if (request.status !== "PENDING") {
      setConfirmAction(null);
      return;
    }

    setProcessingId(String(request.id));
    setPageError(null);
    setSuccessMessage("");

    try {
      await updateLeaveRequestStatus(request.id, status);

      setConfirmAction(null);
      setSuccessMessage(
        status === "APPROVED"
          ? "Đã duyệt đơn xin nghỉ."
          : "Đã từ chối đơn xin nghỉ.",
      );

      setReloadTick((current) => current + 1);
    } catch (error) {
      if (error?.status === 401 || error?.code === "UNAUTHENTICATED") {
        clearSession();
        navigate("/login", { replace: true });
        return;
      }

      if (error?.status === 409 || error?.code === "CONFLICT") {
        setConfirmAction(null);
        setPageError({
          kind: "conflict",
          message: "Đơn đã được xử lý. Đang tải lại trạng thái mới nhất.",
        });
        setReloadTick((current) => current + 1);
        return;
      }

      if (
        error?.status === 403 ||
        error?.status === 404 ||
        error?.code === "FORBIDDEN" ||
        error?.code === "NOT_FOUND"
      ) {
        setConfirmAction(null);
        setPageError(getPageError(error));
        onReload?.();
        setReloadTick((current) => current + 1);
        return;
      }

      setPageError(getPageError(error));
    } finally {
      setProcessingId(null);
    }
  }, [confirmAction, processingId, clearSession, navigate, onReload]);

  const handleReload = useCallback(() => {
    if (pageError?.kind === "forbidden" || pageError?.kind === "not_found") {
      onReload?.();
    }

    setReloadTick((current) => current + 1);
  }, [pageError, onReload]);

  return (
    <TeacherLeaveRequestsView
      userName={user?.fullName || "Giáo viên"}
      availableClasses={homeroomClasses}
      selectedClass={selectedClass}
      activeClassId={String(activeClassId)}
      filter={filter}
      filterOptions={FILTER_OPTIONS}
      leaveRequests={leaveRequests}
      isInitialLoading={
        isLoadingClasses || (isLoading && leaveRequests.length === 0)
      }
      isRefetching={isLoading && leaveRequests.length > 0}
      processingId={processingId}
      confirmAction={confirmAction}
      pageError={pageError}
      successMessage={successMessage}
      onSelectClass={handleSelectClass}
      onChangeFilter={handleChangeFilter}
      onOpenConfirm={handleOpenConfirm}
      onCloseConfirm={handleCloseConfirm}
      onConfirmAction={handleConfirmAction}
      onReload={handleReload}
      onGoHome={() => navigate("/teacher/classes")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
