/* =============================================================================
 * FILE    : src/pages/tenant/TenantBatches.jsx   (route /tenant/batches)
 * PURPOSE : Tenant - batches inside courses (every course of the institute): add / edit, batch students, batch instructor.
 * PERMS   : 161-164 Batches
 * ========================================================================== */
import BatchManager from "../../features/lms/manage/BatchManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantBatches() {
  return (
    <>
      <PageHead title="Batches" subtitle="every course of the institute" />
      <BatchManager pickInstructor columnsKey="tenant_batches" />
    </>
  );
}
