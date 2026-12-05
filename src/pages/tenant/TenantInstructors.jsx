/* =============================================================================
 * FILE    : src/pages/tenant/TenantInstructors.jsx   (route /tenant/instructors)
 * PURPOSE : Tenant - instructors: add instructors with their profile and courses.
 * PERMS   : 181-184 Instructors
 * ========================================================================== */
import InstructorManager from "../../features/people/InstructorManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantInstructors() {
  return (
    <>
      <PageHead title="Instructors" subtitle="add instructors with their profile and courses" icon="fas fa-chalkboard-user" />
      <InstructorManager columnsKey="tenant_instructors" />
    </>
  );
}
