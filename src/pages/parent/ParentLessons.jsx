/* =============================================================================
 * FILE    : src/pages/parent/ParentLessons.jsx   (route /parent/lessons)
 * PURPOSE : Parent - read the lessons of my children's courses (only when the Main Admin grants Lessons : View to the Parent group).
 * PERMS   : 111 Lessons View
 * ========================================================================== */
import LessonViewer from "../../features/lms/learn/LessonViewer.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function ParentLessons() {
  return (
    <>
      <PageHead title="Course Lessons" subtitle="what your children are learning" />
      <LessonViewer />
    </>
  );
}
