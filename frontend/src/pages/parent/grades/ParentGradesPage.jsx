import { useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import { getValidId } from "../../../utils/id";
import { isValidSchoolYear } from "../../../utils/gradeUtils";
import { TERMS } from "../../../constants/academicConstants";
import { groupGrades } from "./gradeHelpers";
import { useParentGradesData } from "./useParentGradesData";
import ParentGradesView from "./ParentGradesView";

export default function ParentGradesPage() {
  const context = useOutletContext();
  const [filters, setFilters] = useState({ schoolYear: "", term: "" });
  return (
    <ParentGradesContent
      key={context.selectedStudent?.id || "none"}
      context={context}
      filters={filters}
      onFiltersChange={setFilters}
    />
  );
}

function ParentGradesContent({ context, filters, onFiltersChange }) {
  const { students, selectedStudent, onSelectStudent, onSwitchAccount } = context;
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const studentId = getValidId(selectedStudent?.id);
  const [subjectId, setSubjectId] = useState("");
  const data = useParentGradesData({ studentId, filters, onResolveFilters: onFiltersChange, clearSession });
  const allRows = useMemo(() => groupGrades(data.items), [data.items]);
  const selectedSubjectId = allRows.some((row) => row.subject.id === subjectId) ? subjectId : "";
  const rows = selectedSubjectId ? allRows.filter((row) => row.subject.id === selectedSubjectId) : allRows;
  const subjectOptions = allRows.map((row) => ({ value: row.subject.id, label: row.subject.name }));
  const studentOptions = students.map((student) => ({
    value: student.id,
    label: student.fullName,
    sublabel: [student.studentCode, student.className].filter(Boolean).join(" · "),
  }));
  const initials =
    selectedStudent?.fullName
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "HS";

  function onStudentChange(rawId) {
    const id = getValidId(rawId);
    if (id && students.some((student) => student.id === id)) onSelectStudent(id);
  }
  function onYearChange(schoolYear) {
    if (isValidSchoolYear(schoolYear) && data.years.includes(schoolYear)) {
      setSubjectId("");
      onFiltersChange({ ...filters, schoolYear });
    }
  }
  function onTermChange(term) {
    if (TERMS.includes(term)) {
      setSubjectId("");
      onFiltersChange({ ...filters, term });
    }
  }
  function onSubjectChange(rawId) {
    const id = getValidId(rawId);
    if (!rawId || subjectOptions.some((option) => option.value === id)) setSubjectId(id);
  }

  return (
    <ParentGradesView
      selectedStudent={selectedStudent}
      studentOptions={studentOptions}
      initials={initials}
      userName={user?.fullName || "Phụ huynh"}
      filters={filters}
      data={data}
      rows={rows}
      subjectOptions={subjectOptions}
      subjectId={selectedSubjectId}
      onStudentChange={onStudentChange}
      onYearChange={onYearChange}
      onTermChange={onTermChange}
      onSubjectChange={onSubjectChange}
      onGoHome={() => navigate("/parent/students")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
