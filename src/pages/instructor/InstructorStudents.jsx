/* =============================================================================
 * FILE    : src/pages/instructor/InstructorStudents.jsx   (route /instructor/students)
 * PURPOSE : Instructor - students: the students of your courses.
 * PERMS   : 171 Students : View
 * ========================================================================== */
import StudentManager from "../../features/people/StudentManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorStudents() {
  return (
    <>
      <PageHead title="Students" subtitle="the students of your courses" icon="fas fa-user-graduate" />
      <StudentManager columnsKey="instructor_students" />
    </>
  );
}
