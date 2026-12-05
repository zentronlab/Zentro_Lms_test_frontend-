/* =============================================================================
 * FILE    : src/pages/admin/AdminLiveClasses.jsx   (route /admin/live-classes)
 * PURPOSE : Admin - live classes of every course in the system: schedule with a meeting link, complete / cancel, open attendance.
 * PERMS   : 121-124 Live Classes, 132 Attendance Mark (shortcut)
 * ========================================================================== */
import LiveClassManager from "../../features/lms/manage/LiveClassManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function AdminLiveClasses() {
  return (
    <>
      <PageHead title="Live Classes" subtitle="every course in the system" />
      <LiveClassManager attendancePath="/admin/attendance" columnsKey="admin_live_classes" />
    </>
  );
}
