/* =============================================================================
 * FILE    : src/pages/tenant/TenantStudents.jsx   (route /tenant/students)
 * PURPOSE : Tenant - students: add students with their profile, courses and batches.
 * PERMS   : 171-174 Students
 * ========================================================================== */
import StudentManager from "../../features/people/StudentManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantStudents() {
  return (
    <>
      <PageHead title="Students" subtitle="add students with their profile, courses and batches" icon="fas fa-user-graduate" />
      <StudentManager columnsKey="tenant_students" />
    </>
  );
}
