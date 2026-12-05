/* =============================================================================
 * FILE    : src/pages/instructor/InstructorLiveClasses.jsx   (route /instructor/live-classes)
 * PURPOSE : Instructor - live classes of only your own courses: schedule with a meeting link, complete / cancel, open attendance.
 * PERMS   : 121-124 Live Classes, 132 Attendance Mark (shortcut)
 * ========================================================================== */
import LiveClassManager from "../../features/lms/manage/LiveClassManager.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function InstructorLiveClasses() {
  return (
    <>
      <PageHead title="Live Classes" subtitle="only your own courses" />
      <LiveClassManager attendancePath="/instructor/attendance" columnsKey="instructor_live_classes" />
    </>
  );
}
