/* =============================================================================
 * FILE    : src/pages/instructor/InstructorCourses.jsx   (route /instructor/courses)
 * PURPOSE : Instructor - courses (only your own courses): add / edit, enroll students.
 * PERMS   : 101-104 Courses, 105-107 Enrollment
 * ========================================================================== */
import CourseManager from "../../features/lms/manage/CourseManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorCourses() {
  return (
    <>
      <PageHead title="Courses" subtitle="only your own courses" />
      <CourseManager columnsKey="instructor_courses" />
    </>
  );
}
