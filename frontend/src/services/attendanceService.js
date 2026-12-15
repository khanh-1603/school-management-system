import { api } from "./api";

/**
 * Lấy dữ liệu điểm danh của một lớp theo ngày.
 *
 * GET /api/classes/:id/attendance?date=YYYY-MM-DD
 *
 * @param {string} classId ID lớp học.
 * @param {string} date Ngày điểm danh theo định dạng YYYY-MM-DD.
 * @param {{ signal?: AbortSignal }} [options] Tùy chọn request.
 * @returns {Promise<{
 *   classId: string,
 *   date: string,
 *   items: Array<{
 *     studentId: string,
 *     studentName: string,
 *     status: string | null
 *   }>
 * }>}
 */
export async function getClassAttendance(classId, date, { signal } = {}) {
  const query = new URLSearchParams({ date });

  const data = await api.get(
    `/classes/${encodeURIComponent(classId)}/attendance?${query.toString()}`,
    { signal },
  );

  return {
    classId: String(data?.classId ?? classId),
    date: String(data?.date ?? date),
    items: Array.isArray(data?.items) ? data.items : [],
  };
}

/**
 * Lưu danh sách điểm danh của một lớp theo ngày.
 *
 * PUT /api/classes/:id/attendance
 *
 * @param {string} classId ID lớp học.
 * @param {{
 *   date: string,
 *   items: Array<{
 *     studentId: string,
 *     status: 'PRESENT' | 'EXCUSED' | 'UNEXCUSED' | 'LATE'
 *   }>
 * }} payload Dữ liệu điểm danh cần lưu.
 * @param {{ signal?: AbortSignal }} [options] Tùy chọn request.
 * @returns {Promise<{
 *   date: string,
 *   updatedCount: number
 * }>}
 */
export async function saveClassAttendance(classId, payload, { signal } = {}) {
  const data = await api.put(
    `/classes/${encodeURIComponent(classId)}/attendance`,
    payload,
    { signal },
  );

  return {
    date: String(data?.date ?? payload.date),
    updatedCount: Number(data?.updatedCount ?? 0),
  };
}
