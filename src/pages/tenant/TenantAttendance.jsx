/* =============================================================================
 * FILE    : src/pages/tenant/TenantAttendance.jsx   (route /tenant/attendance)
 * PURPOSE : Tenant - mark attendance per live class (every course of the institute) and see attendance % per student.
 * PERMS   : 131 View, 132 Mark
 * ========================================================================== */
import AttendanceManager from "../../features/lms/manage/AttendanceManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantAttendance() {
  return (
    <>
      <PageHead title="Attendance" subtitle="every course of the institute" />
      <AttendanceManager />
    </>
  );
}
