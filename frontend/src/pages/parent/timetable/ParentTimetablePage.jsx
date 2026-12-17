import { useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import { getValidId } from "../../../utils/id";
import { isValidSchoolYear } from "../../../utils/gradeUtils";
import { TERMS } from "../../../constants/academicConstants";
import { groupTimetable } from "./timetableHelpers";
import { useParentTimetableData } from "./useParentTimetableData";
import ParentTimetableView from "./ParentTimetableView";

export default function ParentTimetablePage() {
  const context = useOutletContext();
  const [filters, setFilters] = useState({ schoolYear: "", term: "" });
  return (
    <ParentTimetableContent
      key={context.selectedStudent?.id || "none"}
      context={context}
      filters={filters}
      onFiltersChange={setFilters}
    />
  );
}

function ParentTimetableContent({ context, filters, onFiltersChange }) {
  const { students, selectedStudent, onSelectStudent, onSwitchAccount } = context;
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const studentId = getValidId(selectedStudent?.id);
  const data = useParentTimetableData({
    studentId,
    filters,
    onResolveFilters: onFiltersChange,
    clearSession,
  });
  const slots = useMemo(() => groupTimetable(data.items), [data.items]);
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
    if (isValidSchoolYear(schoolYear) && data.years.includes(schoolYear))
      onFiltersChange({ ...filters, schoolYear });
  }

  function onTermChange(term) {
    if (TERMS.includes(term)) onFiltersChange({ ...filters, term });
  }

  return (
    <ParentTimetableView
      selectedStudent={selectedStudent}
      studentOptions={studentOptions}
      initials={initials}
      userName={user?.fullName || "Phụ huynh"}
      filters={filters}
      data={data}
      slots={slots}
      onStudentChange={onStudentChange}
      onYearChange={onYearChange}
      onTermChange={onTermChange}
      onGoHome={() => navigate("/parent/students")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
