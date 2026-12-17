import { useNavigate, useOutletContext } from "react-router-dom";
import ParentStudentsView from "./ParentStudentsView";

function dateLabel(value) {
  if (!value) return "Chưa cập nhật";
  const parts = value.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value;
}

export default function ParentStudentsPage() {
  const navigate = useNavigate();
  const { students: linked, selectedStudent, onReload } = useOutletContext();
  const items = linked.map((student) => ({
    ...student,
    class: { id: student.classId, name: student.className },
    initials: student.fullName.trim().split(/\s+/).slice(-2)
      .map((part) => part.charAt(0)).join("").toUpperCase() || "HS",
    isSelected: student.id === selectedStudent?.id,
  }));

  return (
    <ParentStudentsView
      items={items}
      dateLabel={dateLabel}
      onReload={onReload}
      onGoHome={() => navigate("/")}
    />
  );
}
