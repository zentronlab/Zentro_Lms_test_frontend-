/* =============================================================================
 * FILE    : src/pages/student/StudentExams.jsx   (route /student/exams)
 * PURPOSE : Student - exams: take open online exams (timed, auto graded), see my scores.
 * PERMS   : 141 Exams View, 146 Take Exam
 * ========================================================================== */
import ExamCenter from "../../features/lms/learn/ExamCenter.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function StudentExams() {
  return (
    <>
      <PageHead title="Exams & Results" subtitle="online exams are timed" />
      <ExamCenter mode="student" />
    </>
  );
}
