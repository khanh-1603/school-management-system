import { api } from "./api";

export async function getClassLeaveRequests(classId, { status, signal } = {}) {
  const query = new URLSearchParams();

  if (status) {
    query.set("status", status);
  }

  const queryString = query.toString();
  const endpoint = `/classes/${encodeURIComponent(classId)}/leave-requests`;

  const data = await api.get(
    queryString ? `${endpoint}?${queryString}` : endpoint,
    { signal },
  );

  return {
    items: Array.isArray(data?.items) ? data.items : [],
  };
}

export async function updateLeaveRequestStatus(id, status) {
  if (!["APPROVED", "REJECTED"].includes(status)) {
    throw new Error("Trạng thái đơn xin nghỉ không hợp lệ.");
  }

  const data = await api.patch(`/leave-requests/${encodeURIComponent(id)}`, {
    status,
  });

  return {
    leaveRequest: data?.leaveRequest ?? null,
  };
}
