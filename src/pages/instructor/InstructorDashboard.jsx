/* =============================================================================
 * FILE    : src/pages/instructor/InstructorDashboard.jsx   (route /instructor/dashboard)
 * PURPOSE : Instructor dashboard - own courses only: students, today's classes,
 *           to-do lists (attendance not marked, offline marks missing).
 * API     : GET /api/dashboard (instructor builder)   PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import { num } from "../../utils/format.js";
import { useDashboard, DashHead, KpiTile, Panel, ClassList, ExamList, EnrollmentChart } from "../../features/dashboard/widgets.jsx";
import { fmtDateTime } from "../../features/lms/shared.jsx";

export default function InstructorDashboard() {
  const navigate = useNavigate();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  return (
    <div>
      <DashHead title="My Teaching" d={d} load={load} error={error} />
      <div className="row g-3 mb-3">
        <KpiTile icon="fa-book" label="My courses" value={d && num(k.courses)} to="/instructor/courses" />
        <KpiTile icon="fa-user-graduate" label="My students" value={d && num(k.students)} cls="kpi-success" />
        <KpiTile icon="fa-book-open-reader" label="Lessons" value={d && num(k.lessons)} to="/instructor/lessons" />
        <KpiTile icon="fa-video" label="Classes today" value={d && num(k.classes_today)} cls="kpi-warning" to="/instructor/live-classes" />
      </div>
      <div className="row g-3 mb-3">
        <Panel title="Attendance not marked" icon="fas fa-clipboard-user text-danger" col="col-12 col-lg-6">
          {d && (d.pendingAttendance.length ? (
            <ul className="list-unstyled mb-0">
              {d.pendingAttendance.map((c) => (
                <li key={c.id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                  <div><div className="fw-semibold">{c.title}</div><div className="small text-muted">{c.course_code} · {fmtDateTime(c.start_at)}</div></div>
                  <button type="button" className="btn btn-sm btn-outline-success" onClick={() => navigate(`/instructor/attendance?class=${c.id}`)}>Mark</button>
                </li>
              ))}
            </ul>
          ) : <div className="text-center text-muted py-4 small"><i className="fas fa-circle-check text-success me-1" />All attendance is marked.</div>)}
        </Panel>
        <Panel title="Offline exams waiting for marks" icon="fas fa-pen-to-square text-warning" col="col-12 col-lg-6" to="/instructor/exams">
          {d && (d.pendingMarks.length ? (
            <ul className="list-unstyled mb-0">
              {d.pendingMarks.map((x) => (
                <li key={x.id} className="d-flex justify-content-between border-bottom py-2">
                  <div><div className="fw-semibold">{x.title}</div><div className="small text-muted">{x.course_code} · {fmtDateTime(x.start_at, false)}</div></div>
                  <span className="small text-danger">{x.pending} pending</span>
                </li>
              ))}
            </ul>
          ) : <div className="text-center text-muted py-4 small"><i className="fas fa-circle-check text-success me-1" />No marks pending.</div>)}
        </Panel>
      </div>
      <div className="row g-3">
        <Panel title="My upcoming classes" icon="fas fa-video" col="col-12 col-lg-4" to="/instructor/live-classes"><ClassList rows={d?.classes} join /></Panel>
        <Panel title="My upcoming exams" icon="fas fa-file-pen" col="col-12 col-lg-4" to="/instructor/exams"><ExamList rows={d?.exams} /></Panel>
        <Panel title="Students per course" icon="fas fa-chart-column" col="col-12 col-lg-4">{d && <EnrollmentChart rows={d.chart} id="ins_enroll_chart" />}</Panel>
      </div>
    </div>
  );
}
