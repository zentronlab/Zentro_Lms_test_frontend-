/* =============================================================================
 * FILE    : src/pages/tenant/TenantLessons.jsx   (route /tenant/lessons)
 * PURPOSE : Tenant - lessons of every course of the institute.
 * PERMS   : 111-114 Lessons
 * ========================================================================== */
import LessonManager from "../../features/lms/manage/LessonManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantLessons() {
  return (
    <>
      <PageHead title="Lessons" subtitle="every course of the institute" />
      <LessonManager columnsKey="tenant_lessons" />
    </>
  );
}
