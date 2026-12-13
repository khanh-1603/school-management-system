import { api } from "./api.js";

export function getClassAttendance(classId, date, { signal } = {}) {
  return api.get(`/classes/${encodeURIComponent(classId)}/attendance`, {
    params: { date },
    signal,
  });
}

export function saveClassAttendance(classId, { date, items }) {
  return api.put(`/classes/${encodeURIComponent(classId)}/attendance`, {
    date,
    items,
  });
}
