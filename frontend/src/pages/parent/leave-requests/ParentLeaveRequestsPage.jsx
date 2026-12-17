import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../../../app/AuthContext";
import { getValidId } from "../../../utils/id";
import ParentLeaveRequestsView from "./ParentLeaveRequestsView";
import { useParentLeaveRequestsData } from "./useParentLeaveRequestsData";
import { useParentLeaveRequestActions } from "./useParentLeaveRequestActions";
import { STATUS_OPTIONS } from "./leaveRequestHelpers";

export default function ParentLeaveRequestsPage() {
  const context = useOutletContext();
  return <ParentLeaveRequestsContent key={context.selectedStudent?.id || "none"} context={context} />;
}

function ParentLeaveRequestsContent({ context }) {
  const { students, selectedStudent, onSelectStudent, onSwitchAccount } = context;
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();
  const studentId = getValidId(selectedStudent?.id);
  const [filter, setFilter] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const data = useParentLeaveRequestsData({
    studentId,
    status: filter,
    clearSession,
  });
  const actions = useParentLeaveRequestActions({
    studentId,
    items: data.items,
    refresh: data.refresh,
    clearSession,
    onSuccess: (message) => {
      setSuccessMessage(message);
      setFilter("");
    },
  });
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

  function onFilterChange(value) {
    if (STATUS_OPTIONS.some((option) => option.value === value)) {
      setFilter(value);
      setSuccessMessage("");
    }
  }

  return (
    <ParentLeaveRequestsView
      selectedStudent={selectedStudent}
      studentOptions={studentOptions}
      initials={initials}
      userName={user?.fullName || "Phụ huynh"}
      filter={filter}
      data={data}
      actions={actions}
      successMessage={successMessage}
      onStudentChange={onStudentChange}
      onFilterChange={onFilterChange}
      onGoHome={() => navigate("/parent/students")}
      onSwitchAccount={onSwitchAccount}
    />
  );
}
