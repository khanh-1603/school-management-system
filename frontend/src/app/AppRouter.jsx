import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from "react-router-dom";
import { ROLES, getHomePathByRole } from "../constants/roles";
import { AuthProvider, useAuth } from "./AuthContext";
import { GuestOnly, RequireAuth } from "./RouteGuards";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/StatusPages";
import AuditLogsPage from "../pages/admin/AuditLogsPage";
import ParentAnnouncementsPage from "../pages/parent/ParentAnnouncementsPage";
import TeacherAnnouncementsPage from "../pages/teacher/TeacherAnnouncementsPage";
import StudentsPage from "../pages/parent/StudentsPage";
import TeacherClassesPage from "../pages/teacher/TeacherClassesPage";
import TeacherStudentsPage from "../pages/teacher/TeacherStudentsPage";
import TeacherGradesPage from "../pages/teacher/TeacherGradesPage";
import ParentLayout from "../layouts/ParentLayout";
import TeacherLayout from "../layouts/TeacherLayout";
import AdminLayout from "../layouts/AdminLayout";

/**
 * Xử lý đường dẫn gốc `/`: tự động điều hướng về màn hình theo role hoặc `/login`.
 */
function RootRedirect() {
  const { status, user, sessionError, checkSession } = useAuth();

  if (status === "checking") {
    return <p>Đang kiểm tra phiên...</p>;
  }
  if (status === "error") {
    return (
      <div>
        <p>Không kiểm tra được phiên: {sessionError}</p>
        <button type="button" onClick={checkSession}>
          Thử lại
        </button>
      </div>
    );
  }
  if (status === "authenticated" && user) {
    return <Navigate to={getHomePathByRole(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

/**
 * Bộ định tuyến trung tâm của ứng dụng, áp dụng Route Guard theo vai trò từ server.
 */
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<RootRedirect />} />

      {/* Chỉ người chưa đăng nhập */}
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Nhánh Phụ huynh */}
      <Route element={<RequireAuth allowedRoles={[ROLES.PARENT]} />}>
        <Route path="/parent" element={<ParentLayout />}>
          <Route index element={<Navigate to="students" replace />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="grades" element={<StudentsPage view="grades" />} />
          <Route path="timetable" element={<StudentsPage view="timetable" />} />
          {/* <Route index element={<Navigate to="students" replace />} />
              <Route path="students" element={<ParentStudentsPage />} />
              <Route path="grades" element={<ParentGradesPage />} />
              <Route path="attendance" element={<ParentAttendancePage />} />
              <Route path="leave-requests" element={<ParentLeaveRequestsPage />} />
              <Route path="timetable" element={<ParentTimetablePage />} /> */}
          <Route path="announcements" element={<ParentAnnouncementsPage />} />
        </Route>
      </Route>

      {/* Nhánh Giáo viên */}
      <Route element={<RequireAuth allowedRoles={[ROLES.TEACHER]} />}>
        <Route path="/teacher" element={<TeacherLayout />}>
          <Route index element={<Navigate to="classes" replace />} />
          <Route path="classes" element={<TeacherClassesPage />} />
          <Route path="students" element={<TeacherStudentsPage />} />
          <Route path="grades" element={<TeacherGradesPage />} />
          {/* <Route index element={<Navigate to="classes" replace />} />
              <Route path="classes" element={<TeacherClassesPage />} />
              <Route path="students" element={<TeacherStudentsPage />} />
              <Route path="grades" element={<TeacherGradesPage />} />
              <Route path="attendance" element={<TeacherAttendancePage />} />
              <Route path="leave-requests" element={<TeacherLeaveRequestsPage />} /> */}
          <Route path="announcements" element={<TeacherAnnouncementsPage />} />
        </Route>
      </Route>

      {/* Nhánh Quản trị viên */}
      <Route element={<RequireAuth allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          {/* <Route index element={<Navigate to="users" replace />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="classes" element={<AdminClassesPage />} />
              <Route path="students" element={<AdminStudentsPage />} />
              <Route path="parent-students" element={<AdminParentStudentsPage />} />
              <Route path="teaching-assignments" element={<AdminTeachingAssignmentsPage />} /> */}
          <Route path="audit-logs" element={<AuditLogsPage />} />
        </Route>
      </Route>

      {/* Mọi đường dẫn không khớp */}
      <Route path="*" element={<NotFoundPage />} />
    </>,
  ),
);
export function AppRouter() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
