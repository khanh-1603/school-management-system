import { api } from "./api";

function requestSignal(signal) {
  const timeout = AbortSignal.timeout(20000);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export async function getStudentLeaveRequests(studentId, { status, signal } = {}) {
  const data = await api.get(`/students/${encodeURIComponent(studentId)}/leave-requests`, {
    params: { status },
    signal: requestSignal(signal),
  });
  if (String(data?.studentId) !== String(studentId) || !Array.isArray(data?.items)) {
    throw new Error("Danh sách đơn không khớp học sinh đang xem.");
  }
  return data.items;
}

export function createParentLeaveRequest({ studentId, fromDate, toDate, reason }) {
  return api.post("/leave-requests", { studentId, fromDate, toDate, reason }, { signal: requestSignal() });
}

export function updateParentLeaveRequest(id, { fromDate, toDate, reason }) {
  return api.patch(
    `/leave-requests/${encodeURIComponent(id)}`,
    { fromDate, toDate, reason },
    { signal: requestSignal() },
  );
}
