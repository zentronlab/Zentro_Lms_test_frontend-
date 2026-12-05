/* =============================================================================
 * FILE    : src/pages/admin/AdminExams.jsx   (route /admin/exams)
 * PURPOSE : Admin - exams of every course in the system: online question bank (auto graded) or offline marks entry, results.
 * PERMS   : 141-144 Exams, 145 Enter Marks
 * ========================================================================== */
import ExamManager from "../../features/lms/manage/ExamManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminExams() {
  return (
    <>
      <PageHead title="Exams" subtitle="every course in the system" />
      <ExamManager columnsKey="admin_exams" />
    </>
  );
}
