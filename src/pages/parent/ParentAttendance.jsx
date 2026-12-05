/* =============================================================================
 * FILE    : src/pages/parent/ParentAttendance.jsx   (route /parent/attendance)
 * PURPOSE : Parent - attendance % and records of each linked child.
 * PERMS   : 131 Attendance View
 * ========================================================================== */
import AttendanceRecords from "../../features/lms/learn/AttendanceRecords.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function ParentAttendance() {
  return (
    <>
      <PageHead title="Children's Attendance" subtitle="per child and course" />
      <AttendanceRecords showStudent />
    </>
  );
}
