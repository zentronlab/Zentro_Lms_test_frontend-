/* =============================================================================
 * FILE    : src/pages/admin/AdminLessons.jsx   (route /admin/lessons)
 * PURPOSE : Admin - lessons of every course in the system.
 * PERMS   : 111-114 Lessons
 * ========================================================================== */
import LessonManager from "../../features/lms/manage/LessonManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminLessons() {
  return (
    <>
      <PageHead title="Lessons" subtitle="every course in the system" />
      <LessonManager columnsKey="admin_lessons" />
    </>
  );
}
