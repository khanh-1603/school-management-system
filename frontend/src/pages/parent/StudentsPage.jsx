import {
  StudentsView,
} from "./StudentsView";
import { StudentRecordsView } from "./StudentRecordsView";
import { GradeTableView, GradeTableView1 } from "./StudentGradeViews";
import { TimetableView, TimetableView1 } from "./StudentTimetableViews";
import { useState } from "react";
import { useNavigate, useOutletContext, useLocation } from "react-router-dom";

import { useAcademicQuery } from "../../features/academic/useAcademicQuery";
import { validateSchoolYear } from "../../features/academic/academic";
import {
  getStudentGrades,
  getStudentTimetable,
} from "../../services/parentAcademicService";

function dateLabel(value) {
  if (!value) return "Chưa cập nhật";
  const parts = value.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value;
}

export default function StudentsPage({ view = "grades" }) {
  const {
    students: linked,
    selectedStudent,
    onReload,
    onSelectStudent,
  } = useOutletContext();
  const location = useLocation();
  const studentId = location.pathname.endsWith("/students")
    ? null
    : selectedStudent?.id;
  const navigate = useNavigate();
  const students = { data: { items: linked }, retry: onReload };
  const items = linked.map((student) => ({
    ...student,
    class: { id: student.classId, name: student.className },
  }));
  const selected = items.find((student) => student.id === studentId);

  function refreshAccess() {
    navigate("/parent/students");
    students.retry();
  }

  return (
    <StudentsView
      studentId={studentId}
      selected={selected}
      students={students}
      items={items}
      dateLabel={dateLabel}
      refreshAccess={refreshAccess}
      onSelectStudent={onSelectStudent}
      view={view}
      StudentRecords={StudentRecords}
    />
  );
}

function StudentRecords({ student, view, onAccessLost }) {
  const [draft, setDraft] = useState({ schoolYear: "", term: "" });
  const [filters, setFilters] = useState({ schoolYear: "", term: "" });
  const [validation, setValidation] = useState("");
  const query = useAcademicQuery(
    view === "grades" ? getStudentGrades : getStudentTimetable,
    { studentId: student.id, ...filters },
  );
  const denied =
    query.error &&
    (["FORBIDDEN", "NOT_FOUND"].includes(query.error.code) ||
      [403, 404].includes(query.error.status));

  function apply(event) {
    event.preventDefault();
    const next = { ...draft, schoolYear: draft.schoolYear.trim() };
    const error = validateSchoolYear(next.schoolYear);
    setValidation(error);
    if (!error) {
      setDraft(next);
      setFilters(next);
      query.retry();
    }
  }

  function changeYear(value) {
    setDraft({ ...draft, schoolYear: value });
    if (validation && !validateSchoolYear(value.trim())) setValidation("");
  }

  function clearFilters() {
    setDraft({ schoolYear: "", term: "" });
    setFilters({ schoolYear: "", term: "" });
    setValidation("");
    query.retry();
  }

  return (
    <StudentRecordsView
      view={view}
      apply={apply}
      validation={validation}
      draft={draft}
      setDraft={setDraft}
      onYearChange={changeYear}
      onYearBlur={() => setValidation(validateSchoolYear(draft.schoolYear.trim()))}
      onClearFilters={clearFilters}
      query={query}
      denied={denied}
      onAccessLost={onAccessLost}
      GradeTable={GradeTable}
      filters={filters}
      Timetable={Timetable}
    />
  );
}

function GradeTable({ items, onReload }) {
  const [subjectId, setSubjectId] = useState("");
  const subjects = [
    ...new Map(items.map((item) => [item.subject.id, item.subject])).values(),
  ];
  const rows = new Map();
  for (const item of items) {
    if (subjectId && item.subject.id !== subjectId) continue;
    const key = JSON.stringify([item.schoolYear, item.term, item.subject.id]);
    if (!rows.has(key)) rows.set(key, { ...item, scores: {} });
    rows.get(key).scores[item.scoreType] = item.score;
  }
  if (!items.length) return <GradeTableView onReload={onReload} />;
  return (
    <GradeTableView1
      subjectId={subjectId}
      setSubjectId={setSubjectId}
      subjects={subjects}
      rows={rows}
    />
  );
}

function Timetable({ items, onReload }) {
  const groups = new Map();
  for (const item of items) {
    const key = `${item.schoolYear} · ${item.term}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  if (!items.length) return <TimetableView onReload={onReload} />;
  return <TimetableView1 groups={groups} />;
}
