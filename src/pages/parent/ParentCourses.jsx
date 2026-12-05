/* =============================================================================
 * FILE    : src/pages/parent/ParentCourses.jsx   (route /parent/courses)
 * PURPOSE : Parent - the courses my children attend.
 * PERMS   : 101 Courses View
 * ========================================================================== */
import CourseCards from "../../features/lms/learn/CourseCards.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function ParentCourses() {
  return (
    <>
      <PageHead title="Children's Courses" subtitle="courses your children attend" />
      <CourseCards lessonsPath="/parent/lessons" classesPath="/parent/live-classes" examsPath="/parent/exams" emptyText="Your children are not enrolled in any course yet." />
    </>
  );
}
