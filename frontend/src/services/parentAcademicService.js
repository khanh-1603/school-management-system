import { api } from "./api.js";

// Backend chỉ trả học sinh liên kết với phụ huynh trong session.
export function listLinkedStudents(_args, { signal } = {}) {
  return api.get("/students", { signal });
}

export async function getStudentGrades({ studentId, ...params }, { signal } = {}) {
  const data = await api.get(`/students/${encodeURIComponent(studentId)}/grades`, {
    params,
    signal,
  });
  return verifyStudentRecords(data, studentId);
}

export async function getStudentTimetable({ studentId, ...params }, { signal } = {}) {
  const data = await api.get(`/students/${encodeURIComponent(studentId)}/timetable`, {
    params,
    signal,
  });
  return verifyStudentRecords(data, studentId);
}

function verifyStudentRecords(data, studentId) {
  if (String(data?.studentId) !== String(studentId) || !Array.isArray(data?.items)) {
    throw new Error("Phản hồi không khớp hồ sơ học sinh đang xem.");
  }
  return data;
}
