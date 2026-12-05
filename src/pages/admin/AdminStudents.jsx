/* =============================================================================
 * FILE    : src/pages/admin/AdminStudents.jsx   (route /admin/students)
 * PURPOSE : Admin - students: add students with their profile, courses and batches.
 * PERMS   : 171-174 Students
 * ========================================================================== */
import StudentManager from "../../features/people/StudentManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminStudents() {
  return (
    <>
      <PageHead title="Students" subtitle="add students with their profile, courses and batches" icon="fas fa-user-graduate" />
      <StudentManager columnsKey="admin_students" />
    </>
  );
}
