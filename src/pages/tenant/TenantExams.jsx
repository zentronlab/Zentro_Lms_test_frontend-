/* =============================================================================
 * FILE    : src/pages/tenant/TenantExams.jsx   (route /tenant/exams)
 * PURPOSE : Tenant - exams of every course of the institute: online question bank (auto graded) or offline marks entry, results.
 * PERMS   : 141-144 Exams, 145 Enter Marks
 * ========================================================================== */
import ExamManager from "../../features/lms/manage/ExamManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantExams() {
  return (
    <>
      <PageHead title="Exams" subtitle="every course of the institute" />
      <ExamManager columnsKey="tenant_exams" />
    </>
  );
}
