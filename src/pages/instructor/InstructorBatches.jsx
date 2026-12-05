/* =============================================================================
 * FILE    : src/pages/instructor/InstructorBatches.jsx   (route /instructor/batches)
 * PURPOSE : Instructor - batches inside courses (your courses and the batches you teach): add / edit, batch students.
 * PERMS   : 161-164 Batches
 * ========================================================================== */
import BatchManager from "../../features/lms/manage/BatchManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorBatches() {
  return (
    <>
      <PageHead title="Batches" subtitle="your courses and the batches you teach" />
      <BatchManager columnsKey="instructor_batches" />
    </>
  );
}
