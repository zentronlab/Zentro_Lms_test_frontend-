/* =============================================================================
 * FILE    : src/pages/parent/ParentDashboard.jsx   (route /parent/dashboard)
 * PURPOSE : Parent dashboard - linked children overview (courses, attendance %,
 *           average score) plus upcoming classes, exams, and latest results.
 * API     : GET /api/dashboard (parent builder)       PERMS : 9
 * ========================================================================== */
import { Award, FileCheck2, Video } from "lucide-react";
import { useDashboard, DashHead, Panel, ClassList, ExamList, ResultList } from "../../features/dashboard/widgets.jsx";
import { EmptyCard, pctText } from "../../features/lms/shared.jsx";
import { initials } from "../../utils/format.js";

const tone = (p) => (p === null || p === undefined ? "text-muted" : p >= 75 ? "text-success" : p >= 50 ? "text-warning" : "text-danger");

export default function ParentDashboard() {
  const { d, error, load } = useDashboard();
  return (
    <div>
      <DashHead
        title="My Children"
        subtitle="Academic progress, attendance, class schedule, and exam results"
        d={d}
        load={load}
        error={error}
      />
      {d && !d.children.length && (
        <EmptyCard icon="fas fa-people-roof" text="No student is linked to your account yet. Please contact the institute." />
      )}
      <div className="row g-3 mb-3">
        {(d?.children || []).map((c) => (
          <div key={c.id} className="col-12 col-md-6 col-xl-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0"
                    style={{
                      width: 42,
                      height: 42,
                      background: "var(--app-primary-soft)",
                      color: "var(--app-primary)",
                      border: "1px solid var(--app-primary-border)",
                      fontSize: "0.85rem",
                    }}
                  >
                    {initials(c.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="fw-semibold text-truncate">{c.name}</div>
                    <div className="small text-muted text-truncate">{c.email}</div>
                  </div>
                </div>
                <div className="row text-center g-0 pt-2 border-top" style={{ borderColor: "var(--app-border)" }}>
                  <div className="col-4 border-end" style={{ borderColor: "var(--app-border)" }}>
                    <div className="fs-5 fw-bold" style={{ fontVariantNumeric: "tabular-nums" }}>{c.courses}</div>
                    <div className="small text-muted">Courses</div>
                  </div>
                  <div className="col-4 border-end" style={{ borderColor: "var(--app-border)" }}>
                    <div className={`fs-5 fw-bold ${tone(c.attendance)}`} style={{ fontVariantNumeric: "tabular-nums" }}>{pctText(c.attendance)}</div>
                    <div className="small text-muted">Attendance</div>
                  </div>
                  <div className="col-4">
                    <div className={`fs-5 fw-bold ${tone(c.avg_score)}`} style={{ fontVariantNumeric: "tabular-nums" }}>{pctText(c.avg_score)}</div>
                    <div className="small text-muted">Avg. score</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="row g-3">
        <Panel title="Upcoming classes" lucideIcon={Video} col="col-12 col-lg-4" to="/parent/live-classes">
          <ClassList rows={d?.classes} />
        </Panel>
        <Panel title="Upcoming exams" lucideIcon={FileCheck2} col="col-12 col-lg-4" to="/parent/exams">
          <ExamList rows={d?.exams} />
        </Panel>
        <Panel title="Latest results" lucideIcon={Award} col="col-12 col-lg-4" to="/parent/exams">
          <ResultList rows={d?.results} showStudent />
        </Panel>
      </div>
    </div>
  );
}
