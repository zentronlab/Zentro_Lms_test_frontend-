/* =============================================================================
 * FILE    : src/pages/student/StudentLiveClasses.jsx   (route /student/live-classes)
 * PURPOSE : Student - my class schedule with join links (green 10 min before start).
 * PERMS   : 121 Live Classes View
 * ========================================================================== */
import ClassSchedule from "../../features/lms/learn/ClassSchedule.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function StudentLiveClasses() {
  return (
    <>
      <PageHead title="Live Classes" subtitle="join from here at class time" />
      <ClassSchedule />
    </>
  );
}
