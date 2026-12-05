/* =============================================================================
 * FILE    : src/pages/parent/ParentDashboard.jsx   (route /parent/dashboard)
 * PURPOSE : Parent dashboard - one card per linked child (courses, attendance %,
 *           average score) + upcoming classes / exams and latest results.
 * API     : GET /api/dashboard (parent builder)       PERMS : 9
 * ========================================================================== */
import { useDashboard, DashHead, Panel, ClassList, ExamList, ResultList } from "../../features/dashboard/widgets.jsx";
import { EmptyCard, pctText } from "../../features/lms/shared.jsx";
import { initials } from "../../utils/format.js";

const tone = (p) => (p === null || p === undefined ? "text-muted" : p >= 75 ? "text-success" : p >= 50 ? "text-warning" : "text-danger");

export default function ParentDashboard() {
  const { d, error, load } = useDashboard();
  return (
    <div>
      <DashHead title="My Children" d={d} load={load} error={error} />
      {d && !d.children.length && <EmptyCard icon="fas fa-people-roof" text="No student is linked to your account yet. Please contact the institute." />}
      <div className="row g-3 mb-3">
        {(d?.children || []).map((c) => (
          <div key={c.id} className="col-12 col-md-6 col-xl-4">
            <div className="card h-100"><div className="card-body">
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary text-white fw-bold" style={{ width: 44, height: 44 }}>{initials(c.name)}</span>
                <div><div className="fw-bold">{c.name}</div><div className="small text-muted">{c.email}</div></div>
              </div>
              <div className="row text-center g-0">
                <div className="col-4 border-end"><div className="fs-4 fw-bold">{c.courses}</div><div className="small text-muted">Courses</div></div>
                <div className="col-4 border-end"><div className={`fs-4 fw-bold ${tone(c.attendance)}`}>{pctText(c.attendance)}</div><div className="small text-muted">Attendance</div></div>
                <div className="col-4"><div className={`fs-4 fw-bold ${tone(c.avg_score)}`}>{pctText(c.avg_score)}</div><div className="small text-muted">Avg. score</div></div>
              </div>
            </div></div>
          </div>
        ))}
      </div>
      <div className="row g-3">
        <Panel title="Upcoming classes" icon="fas fa-video" col="col-12 col-lg-4" to="/parent/live-classes"><ClassList rows={d?.classes} /></Panel>
        <Panel title="Upcoming exams" icon="fas fa-file-pen" col="col-12 col-lg-4" to="/parent/exams"><ExamList rows={d?.exams} /></Panel>
        <Panel title="Latest results" icon="fas fa-square-poll-vertical" col="col-12 col-lg-4" to="/parent/exams"><ResultList rows={d?.results} showStudent /></Panel>
      </div>
    </div>
  );
}
