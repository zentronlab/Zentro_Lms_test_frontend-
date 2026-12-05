/* =============================================================================
 * FILE    : src/pages/admin/AdminAttendance.jsx   (route /admin/attendance)
 * PURPOSE : Admin - mark attendance per live class (every course in the system) and see attendance % per student.
 * PERMS   : 131 View, 132 Mark
 * ========================================================================== */
import AttendanceManager from "../../features/lms/manage/AttendanceManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminAttendance() {
  return (
    <>
      <PageHead title="Attendance" subtitle="every course in the system" />
      <AttendanceManager />
    </>
  );
}
