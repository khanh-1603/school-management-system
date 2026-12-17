import { api } from "./api";

export async function getStudentAttendance(studentId, { signal } = {}) {
  const timeout = AbortSignal.timeout(20000);
  const data = await api.get(`/students/${encodeURIComponent(studentId)}/attendance`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (String(data?.studentId) !== String(studentId) || !Array.isArray(data?.items)) {
    throw new Error("Lịch sử điểm danh không khớp học sinh đang xem.");
  }
  return data.items;
}
