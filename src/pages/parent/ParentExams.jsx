/* =============================================================================
 * FILE    : src/pages/parent/ParentExams.jsx   (route /parent/exams)
 * PURPOSE : Parent - exams of my children's courses and each child's result.
 * PERMS   : 141 Exams View
 * ========================================================================== */
import ExamCenter from "../../features/lms/learn/ExamCenter.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function ParentExams() {
  return (
    <>
      <PageHead title="Exams & Results" subtitle="your children's results" />
      <ExamCenter mode="parent" />
    </>
  );
}
