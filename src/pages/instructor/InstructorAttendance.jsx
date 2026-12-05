/* =============================================================================
 * FILE    : src/pages/instructor/InstructorAttendance.jsx   (route /instructor/attendance)
 * PURPOSE : Instructor - mark attendance per live class (only your own courses) and see attendance % per student.
 * PERMS   : 131 View, 132 Mark
 * ========================================================================== */
import AttendanceManager from "../../features/lms/manage/AttendanceManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorAttendance() {
  return (
    <>
      <PageHead title="Attendance" subtitle="only your own courses" />
      <AttendanceManager />
    </>
  );
}
