/* =============================================================================
 * FILE    : src/pages/parent/ParentLiveClasses.jsx   (route /parent/live-classes)
 * PURPOSE : Parent - class schedule of my children's courses (no join links).
 * PERMS   : 121 Live Classes View
 * ========================================================================== */
import ClassSchedule from "../../features/lms/learn/ClassSchedule.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function ParentLiveClasses() {
  return (
    <>
      <PageHead title="Class Schedule" subtitle="your children's live classes" />
      <ClassSchedule allowJoin={false} />
    </>
  );
}
