/* =============================================================================
 * FILE    : src/pages/admin/AdminCourses.jsx   (route /admin/courses)
 * PURPOSE : Admin - courses (every course in the system): add / edit, assign instructors, enroll students.
 * PERMS   : 101-104 Courses, 105-107 Enrollment
 * ========================================================================== */
import CourseManager from "../../features/lms/manage/CourseManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminCourses() {
  return (
    <>
      <PageHead title="Courses" subtitle="every course in the system" />
      <CourseManager pickInstructor columnsKey="admin_courses" />
    </>
  );
}
