/* =============================================================================
 * FILE    : src/pages/student/StudentLessons.jsx   (route /student/lessons)
 * PURPOSE : Student - read the lessons of my courses (video, notes, resources).
 * PERMS   : 111 Lessons View
 * ========================================================================== */
import LessonViewer from "../../features/lms/learn/LessonViewer.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function StudentLessons() {
  return (
    <>
      <PageHead title="Lessons" subtitle="learn at your own pace" />
      <LessonViewer />
    </>
  );
}
