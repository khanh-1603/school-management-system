import { api } from "./api.js";

/** Backend chỉ trả học sinh liên kết với phụ huynh trong session. */
export function listLinkedStudents(_args, { signal } = {}) {
  return api.get("/students", { signal });
}

export function getStudentGrades({ studentId, ...params }, { signal } = {}) {
  return api.get(`/students/${encodeURIComponent(studentId)}/grades`, {
    params,
    signal,
  });
}

export function getStudentTimetable({ studentId, ...params }, { signal } = {}) {
  return api.get(`/students/${encodeURIComponent(studentId)}/timetable`, {
    params,
    signal,
  });
}
