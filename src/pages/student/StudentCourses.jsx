/* =============================================================================
 * FILE    : src/pages/student/StudentCourses.jsx   (route /student/courses)
 * PURPOSE : Student - my enrolled courses as cards with shortcuts to lessons, classes and exams.
 * PERMS   : 101 Courses View
 * ========================================================================== */
import CourseCards from "../../features/lms/learn/CourseCards.jsx";
import { PageHead } from "../../features/lms/shared.jsx";

export default function StudentCourses() {
  return (
    <>
      <PageHead title="My Courses" subtitle="courses you are enrolled in" />
      <CourseCards lessonsPath="/student/lessons" classesPath="/student/live-classes" examsPath="/student/exams" />
    </>
  );
}
