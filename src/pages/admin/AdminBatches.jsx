/* =============================================================================
 * FILE    : src/pages/admin/AdminBatches.jsx   (route /admin/batches)
 * PURPOSE : Admin - batches inside courses (every course in the system): add / edit, batch students, batch instructor.
 * PERMS   : 161-164 Batches
 * ========================================================================== */
import BatchManager from "../../features/lms/manage/BatchManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminBatches() {
  return (
    <>
      <PageHead title="Batches" subtitle="every course in the system" />
      <BatchManager pickInstructor columnsKey="admin_batches" />
    </>
  );
}
