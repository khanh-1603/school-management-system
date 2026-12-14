import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  listLinkedStudents,
  getStudentGrades,
  getStudentTimetable,
} from "../src/services/parentAcademicService.js";
import {
  displayScore,
  validateSchoolYear,
} from "../src/features/academic/academic.js";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("linked students use the current session without client-supplied parentId", async () => {
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, options };
    return Response.json({ success: true, data: { items: [] } });
  };
  assert.deepEqual(await listLinkedStudents(), { items: [] });
  assert.equal(captured.url, "/api/students");
  assert.equal(captured.options.credentials, "include");
  assert.equal(captured.options.method, "GET");
  assert.equal(captured.options.body, undefined);
});

test("grades and timetable omit empty filters and forward abort signals", async () => {
  const controller = new AbortController();
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    return Response.json({
      success: true,
      data: { studentId: "12", items: [] },
    });
  };
  await getStudentGrades(
    { studentId: "12", schoolYear: "2026-2027", term: "HK1", subjectId: "" },
    { signal: controller.signal },
  );
  await getStudentTimetable({ studentId: "12", schoolYear: "", term: "" });
  assert.equal(
    requests[0].url,
    "/api/students/12/grades?schoolYear=2026-2027&term=HK1",
  );
  assert.equal(requests[0].options.signal, controller.signal);
  assert.equal(requests[1].url, "/api/students/12/timetable");
});

test("access errors retain machine-readable code for the access recovery UI", async () => {
  globalThis.fetch = async () =>
    Response.json(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Không tìm thấy" },
      },
      { status: 404 },
    );
  await assert.rejects(
    () => getStudentGrades({ studentId: "12" }),
    (error) => error.code === "NOT_FOUND" && error.status === 404,
  );
});

test("zero scores are shown and school years are explicit optional filters", () => {
  assert.equal(displayScore(0), "0");
  assert.equal(displayScore(undefined), "—");
  assert.equal(displayScore(8.25), "8,25");
  assert.equal(validateSchoolYear(""), "");
  assert.equal(validateSchoolYear("2026-2027"), "");
  assert.notEqual(validateSchoolYear("2026/2027"), "");
});

test("student records reject a mismatched child or malformed items", async () => {
  for (const records of [
    { studentId: "99", items: [] },
    { studentId: "12", items: null },
  ]) {
    globalThis.fetch = async () => Response.json({ success: true, data: records });
    await assert.rejects(() => getStudentGrades({ studentId: "12" }), /không khớp/);
    await assert.rejects(() => getStudentTimetable({ studentId: "12" }), /không khớp/);
  }
});
