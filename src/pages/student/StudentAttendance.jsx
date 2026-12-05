/* =============================================================================
 * FILE    : src/pages/student/StudentAttendance.jsx   (route /student/attendance)
 * PURPOSE : Student - my attendance % per course and class-by-class record (read only).
 * PERMS   : 131 Attendance View
 * ========================================================================== */
import AttendanceRecords from "../../features/lms/learn/AttendanceRecords.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function StudentAttendance() {
  return (
    <>
      <PageHead title="My Attendance" subtitle="75% or more is recommended" />
      <AttendanceRecords />
    </>
  );
}
