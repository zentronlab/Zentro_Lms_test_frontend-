/* =============================================================================
 * FILE    : src/pages/tenant/TenantCourses.jsx   (route /tenant/courses)
 * PURPOSE : Tenant - courses (every course of the institute): add / edit, assign instructors, enroll students.
 * PERMS   : 101-104 Courses, 105-107 Enrollment
 * ========================================================================== */
import CourseManager from "../../features/lms/manage/CourseManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantCourses() {
  return (
    <>
      <PageHead title="Courses" subtitle="every course of the institute" />
      <CourseManager pickInstructor columnsKey="tenant_courses" />
    </>
  );
}
