/* =============================================================================
 * FILE    : src/routes/AppRoutes.jsx
 * PURPOSE : All routes. Each role has its own folder (src/pages/<role>/) and URL
 *           prefix; <RequirePage> refuses another role's prefix and pages whose
 *           permission ids the user lacks. Pages load on demand (React.lazy).
 *           Paths must match src/routes/menuConfig.js.
 * ========================================================================== */
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import { RequireAuth, RequirePage, HomeRedirect } from "./ProtectedRoute.jsx";
import Loader from "../components/common/Loader.jsx";
import LoginPage from "../pages/authentication/LoginPage.jsx";
import ForgotPasswordPage from "../pages/authentication/ForgotPasswordPage.jsx";
import ResetPasswordPage from "../pages/authentication/ResetPasswordPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";

/* one entry per page folder: path segment -> component (lazy) */
const PAGES = {
  admin: {
    dashboard: lazy(() => import("../pages/admin/AdminDashboard.jsx")),
    courses: lazy(() => import("../pages/admin/AdminCourses.jsx")),
    batches: lazy(() => import("../pages/admin/AdminBatches.jsx")),
    students: lazy(() => import("../pages/admin/AdminStudents.jsx")),
    instructors: lazy(() => import("../pages/admin/AdminInstructors.jsx")),
    lessons: lazy(() => import("../pages/admin/AdminLessons.jsx")),
    "live-classes": lazy(() => import("../pages/admin/AdminLiveClasses.jsx")),
    attendance: lazy(() => import("../pages/admin/AdminAttendance.jsx")),
    exams: lazy(() => import("../pages/admin/AdminExams.jsx")),
    users: lazy(() => import("../pages/settings/UsersPage.jsx")),
    "permission-groups": lazy(() => import("../pages/settings/PermissionGroupsPage.jsx")),
    integrations: lazy(() => import("../pages/settings/IntegrationsPage.jsx")),
  },
  tenant: {
    dashboard: lazy(() => import("../pages/tenant/TenantDashboard.jsx")),
    courses: lazy(() => import("../pages/tenant/TenantCourses.jsx")),
    batches: lazy(() => import("../pages/tenant/TenantBatches.jsx")),
    students: lazy(() => import("../pages/tenant/TenantStudents.jsx")),
    instructors: lazy(() => import("../pages/tenant/TenantInstructors.jsx")),
    lessons: lazy(() => import("../pages/tenant/TenantLessons.jsx")),
    "live-classes": lazy(() => import("../pages/tenant/TenantLiveClasses.jsx")),
    attendance: lazy(() => import("../pages/tenant/TenantAttendance.jsx")),
    exams: lazy(() => import("../pages/tenant/TenantExams.jsx")),
    users: lazy(() => import("../pages/settings/UsersPage.jsx")),
    "permission-groups": lazy(() => import("../pages/settings/PermissionGroupsPage.jsx")),
    integrations: lazy(() => import("../pages/settings/IntegrationsPage.jsx")),
  },
  instructor: {
    dashboard: lazy(() => import("../pages/instructor/InstructorDashboard.jsx")),
    courses: lazy(() => import("../pages/instructor/InstructorCourses.jsx")),
    batches: lazy(() => import("../pages/instructor/InstructorBatches.jsx")),
    students: lazy(() => import("../pages/instructor/InstructorStudents.jsx")),
    lessons: lazy(() => import("../pages/instructor/InstructorLessons.jsx")),
    "live-classes": lazy(() => import("../pages/instructor/InstructorLiveClasses.jsx")),
    attendance: lazy(() => import("../pages/instructor/InstructorAttendance.jsx")),
    exams: lazy(() => import("../pages/instructor/InstructorExams.jsx")),
  },
  student: {
    dashboard: lazy(() => import("../pages/student/StudentDashboard.jsx")),
    courses: lazy(() => import("../pages/student/StudentCourses.jsx")),
    lessons: lazy(() => import("../pages/student/StudentLessons.jsx")),
    "live-classes": lazy(() => import("../pages/student/StudentLiveClasses.jsx")),
    attendance: lazy(() => import("../pages/student/StudentAttendance.jsx")),
    exams: lazy(() => import("../pages/student/StudentExams.jsx")),
  },
  parent: {
    dashboard: lazy(() => import("../pages/parent/ParentDashboard.jsx")),
    courses: lazy(() => import("../pages/parent/ParentCourses.jsx")),
    lessons: lazy(() => import("../pages/parent/ParentLessons.jsx")),
    "live-classes": lazy(() => import("../pages/parent/ParentLiveClasses.jsx")),
    attendance: lazy(() => import("../pages/parent/ParentAttendance.jsx")),
    exams: lazy(() => import("../pages/parent/ParentExams.jsx")),
  },
};
const ProfilePage = lazy(() => import("../pages/settings/ProfilePage.jsx"));
const NotificationsPage = lazy(() => import("../pages/settings/NotificationsPage.jsx"));
const MeetingRoomPage = lazy(() => import("../pages/MeetingRoomPage.jsx"));

const page = (El) => (
  <RequirePage>
    <Suspense fallback={<Loader />}><El /></Suspense>
  </RequirePage>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/meeting" element={<RequireAuth><Suspense fallback={<Loader />}><MeetingRoomPage /></Suspense></RequireAuth>} />
      <Route element={<RequireAuth><MainLayout /></RequireAuth>}>
        <Route index element={<HomeRedirect />} />
        <Route path="/home" element={<HomeRedirect />} />
        {Object.entries(PAGES).flatMap(([role, pages]) =>
          Object.entries(pages).map(([seg, El]) => <Route key={`${role}/${seg}`} path={`/${role}/${seg}`} element={page(El)} />))}
        <Route path="/notifications" element={page(NotificationsPage)} />
        <Route path="/profile" element={page(ProfilePage)} />
        <Route path="/profile/:id" element={page(ProfilePage)} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
