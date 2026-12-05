/* =============================================================================
 * FILE    : src/pages/instructor/InstructorExams.jsx   (route /instructor/exams)
 * PURPOSE : Instructor - exams of only your own courses: online question bank (auto graded) or offline marks entry, results.
 * PERMS   : 141-144 Exams, 145 Enter Marks
 * ========================================================================== */
import ExamManager from "../../features/lms/manage/ExamManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorExams() {
  return (
    <>
      <PageHead title="Exams" subtitle="only your own courses" />
      <ExamManager columnsKey="instructor_exams" />
    </>
  );
}
