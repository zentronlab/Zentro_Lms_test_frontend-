/* =============================================================================
 * FILE    : src/pages/instructor/InstructorLessons.jsx   (route /instructor/lessons)
 * PURPOSE : Instructor - lessons of only your own courses.
 * PERMS   : 111-114 Lessons
 * ========================================================================== */
import LessonManager from "../../features/lms/manage/LessonManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorLessons() {
  return (
    <>
      <PageHead title="Lessons" subtitle="only your own courses" />
      <LessonManager columnsKey="instructor_lessons" />
    </>
  );
}
