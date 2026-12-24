/* =============================================================================
 * FILE    : src/features/lms/learn/CourseCards.jsx
 * PURPOSE : Courses as cards (students: enrolled courses; parents: the courses
 *           their children attend) with instructor, dates, counts and links.
 *   <CourseCards lessonsPath="/student/lessons" classesPath="/student/live-classes" />
 * ========================================================================== */
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { courseService } from "../../../services/lmsService.js";
import { PERM, canViewProfile } from "../../../utils/permissions.js";
import { dmy } from "../../../utils/format.js";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { EmptyCard, resolveMediaUrl, useLoad } from "../shared.jsx";

export default function CourseCards({ lessonsPath, classesPath, examsPath, emptyText = "You are not enrolled in any course yet." }) {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [rows, loading, error] = useLoad(() => courseService.list({ items_per_page: 200 }), []);
  if (error) return <ErrorCard message={error} />;
  if (loading) return <div className="p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div>;
  if (!rows.length) return <EmptyCard icon="fas fa-book" text={emptyText} />;

  return (
    <div className="row g-3">
      {rows.map((c) => (
        <div key={c.id} className="col-12 col-md-6 col-xl-4">
          <div className="card h-100 overflow-hidden">
            {c.thumbnail_url && (
              <div className="ui-course-card-thumb">
                <img src={resolveMediaUrl(c.thumbnail_url)} alt={c.title}
                  onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} />
              </div>
            )}
            <div className="card-body d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="ui-code">{c.code}</span>
              {c.category && <span className="badge-status info">{c.category}</span>}
            </div>
            <h5 className="fw-semibold mt-1 mb-1" style={{ fontSize: "1.02rem", letterSpacing: "-0.01em" }}>{c.title}</h5>
            <div className="small text-muted mb-2">
              <i className="fas fa-chalkboard-user me-1" />
              {c.instructor ? (
                canViewProfile(user, "instructor", c.instructor_id) ? (
                  <Link to={`/profile/${c.instructor_id}`} className="text-decoration-none fw-semibold">{c.instructor}</Link>
                ) : c.instructor
              ) : "Instructor to be announced"}
            </div>
            {c.description && <p className="small text-muted mb-2" style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.description}</p>}
            {c.start_date && <div className="small text-muted mb-2"><i className="far fa-calendar me-1" />{dmy(c.start_date)} &ndash; {dmy(c.end_date)}</div>}
            <div className="d-flex gap-3 small text-muted mb-3 pt-2 border-top" style={{ borderColor: "var(--app-border)" }}>
              <span><i className="fas fa-book-open me-1" />{c.lessons} lessons</span>
              <span><i className="fas fa-video me-1" />{c.upcoming_classes} upcoming</span>
              <span><i className="fas fa-file-pen me-1" />{c.exams} exams</span>
            </div>
            <div className="mt-auto d-flex gap-2 flex-wrap">
              {lessonsPath && can(PERM.LESSON.view) && <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate(`${lessonsPath}?course=${c.id}`)}><i className="fas fa-book-open-reader me-1" />Lessons</button>}
              {classesPath && can(PERM.LIVE_CLASS.view) && <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => navigate(`${classesPath}?course=${c.id}`)}><i className="fas fa-video me-1" />Classes</button>}
              {examsPath && can(PERM.EXAM.view) && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => navigate(`${examsPath}?course=${c.id}`)}><i className="fas fa-file-pen me-1" />Exams</button>}
            </div>
          </div></div>
        </div>
      ))}
    </div>
  );
}
