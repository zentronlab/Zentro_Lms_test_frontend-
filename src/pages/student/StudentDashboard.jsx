/* =============================================================================
 * FILE    : src/pages/student/StudentDashboard.jsx   (route /student/dashboard)
 * PURPOSE : Student dashboard - exams open now, next classes with join button,
 *           my courses, attendance %, average score, latest results.
 * API     : GET /api/dashboard (student builder)      PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useDashboard, DashHead, KpiTile, Panel, ClassList, ExamList, ResultList } from "../../features/dashboard/widgets.jsx";
import { pctText } from "../../features/lms/shared.jsx";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  return (
    <div>
      <DashHead title={`Hello, ${user?.name?.split(" ")[0] || ""}`} d={d} load={load} error={error} />
      {d?.openExams?.length > 0 && (
        <div className="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span><i className="fas fa-bolt me-1" /><b>{d.openExams.length} exam(s) open now:</b> {d.openExams.map((x) => `${x.title} (${x.course_code})`).join(", ")}</span>
          <button type="button" className="btn btn-sm btn-warning" onClick={() => navigate("/student/exams")}>Go to exams</button>
        </div>
      )}
      <div className="row g-3 mb-3">
        <KpiTile icon="fa-book" label="My courses" value={d && k.courses} to="/student/courses" />
        <KpiTile icon="fa-clipboard-user" label="Attendance" value={d && pctText(k.attendance)} sub={d && `${k.attended} of ${k.held} classes`}
          cls={k.attendance === null || k.attendance === undefined ? "" : k.attendance >= 75 ? "kpi-success" : "kpi-danger"} to="/student/attendance" />
        <KpiTile icon="fa-star" label="Average score" value={d && pctText(k.avg_score)} sub="latest results" to="/student/exams" />
        <KpiTile icon="fa-file-pen" label="Exams open" value={d && k.open_exams} cls={k.open_exams ? "kpi-warning" : ""} to="/student/exams" />
      </div>
      <div className="row g-3 mb-3">
        <Panel title="Next live classes" icon="fas fa-video" col="col-12 col-lg-6" to="/student/live-classes"><ClassList rows={d?.classes} join /></Panel>
        <Panel title="My courses" icon="fas fa-book" col="col-12 col-lg-6" to="/student/courses">
          {d && (d.courses.length ? (
            <ul className="list-unstyled mb-0">
              {d.courses.map((c) => (
                <li key={c.id} className="d-flex justify-content-between align-items-center border-bottom py-2 pointer" onClick={() => navigate(`/student/lessons?course=${c.id}`)}>
                  <div><div className="fw-semibold">{c.title}</div><div className="small text-muted">{c.code} · {c.instructor || "Instructor TBA"}</div></div>
                  <span className="small text-muted">{c.lessons} lessons <i className="fas fa-chevron-right ms-1" /></span>
                </li>
              ))}
            </ul>
          ) : <div className="text-center text-muted py-4 small">You are not enrolled in any course yet.</div>)}
        </Panel>
      </div>
      <div className="row g-3">
        <Panel title="Upcoming exams" icon="fas fa-file-pen" col="col-12 col-lg-6" to="/student/exams"><ExamList rows={d?.exams} /></Panel>
        <Panel title="My latest results" icon="fas fa-square-poll-vertical" col="col-12 col-lg-6" to="/student/exams"><ResultList rows={d?.results} /></Panel>
      </div>
    </div>
  );
}
