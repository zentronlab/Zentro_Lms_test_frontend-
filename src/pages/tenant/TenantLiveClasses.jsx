/* =============================================================================
 * FILE    : src/pages/tenant/TenantLiveClasses.jsx   (route /tenant/live-classes)
 * PURPOSE : Tenant - live classes of every course of the institute: schedule with a meeting link, complete / cancel, open attendance.
 * PERMS   : 121-124 Live Classes, 132 Attendance Mark (shortcut)
 * ========================================================================== */
import LiveClassManager from "../../features/lms/manage/LiveClassManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function TenantLiveClasses() {
  return (
    <>
      <PageHead title="Live Classes" subtitle="every course of the institute" />
      <LiveClassManager attendancePath="/tenant/attendance" columnsKey="tenant_live_classes" />
    </>
  );
}
