/* =============================================================================
 * FILE    : src/pages/student/StudentDashboard.jsx   (route /student/dashboard)
 * PURPOSE : Student dashboard - open exams banner, upcoming live classes,
 *           enrolled courses, attendance %, average score, and latest results.
 * API     : GET /api/dashboard (student builder)      PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Award,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  Video,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useDashboard, DashHead, QuickActions, KpiTile, Panel, ClassList, ExamList, ResultList } from "../../features/dashboard/widgets.jsx";
import { pctText } from "../../features/lms/shared.jsx";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  const firstName = user?.name?.split(" ")[0] || "Student";

  return (
    <div>
      <DashHead
        title={`Welcome back, ${firstName}`}
        subtitle="Your courses, live class schedule, attendance, and upcoming exams"
        d={d}
        load={load}
        error={error}
      />

      <QuickActions
        items={[
          { label: "My courses", icon: BookOpen, to: "/student/courses" },
          { label: "Live classes", icon: Video, to: "/student/live-classes" },
          { label: "Attendance", icon: ClipboardCheck, to: "/student/attendance" },
          { label: "Exams & results", icon: FileCheck2, to: "/student/exams" },
        ]}
      />

      {d?.openExams?.length > 0 && (
        <div
          className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 p-3 rounded border"
          style={{ background: "var(--app-warning-soft)", borderColor: "var(--app-warning-border)", color: "var(--app-warning)" }}
        >
          <span className="d-flex align-items-center gap-2" style={{ fontSize: "0.86rem" }}>
            <AlertCircle size={17} strokeWidth={2} />
            <span>
              <strong>{d.openExams.length} exam(s) open now:</strong>{" "}
              {d.openExams.map((x) => `${x.title} (${x.course_code})`).join(", ")}
            </span>
          </span>
          <button type="button" className="btn btn-sm btn-warning fw-semibold" onClick={() => navigate("/student/exams")}>
            Open Exams
          </button>
        </div>
      )}

      <div className="row g-3 mb-3">
        <KpiTile lucideIcon={BookOpen} label="My courses" value={d && k.courses} to="/student/courses" />
        <KpiTile
          lucideIcon={ClipboardCheck}
          label="Attendance"
          value={d && pctText(k.attendance)}
          sub={d && `${k.attended} of ${k.held} classes`}
          cls={k.attendance === null || k.attendance === undefined ? "" : k.attendance >= 75 ? "kpi-success" : "kpi-danger"}
          to="/student/attendance"
        />
        <KpiTile lucideIcon={Award} label="Average score" value={d && pctText(k.avg_score)} sub="latest results" to="/student/exams" />
        <KpiTile lucideIcon={FileCheck2} label="Exams open" value={d && k.open_exams} cls={k.open_exams ? "kpi-warning" : ""} to="/student/exams" />
      </div>

      <div className="row g-3 mb-3">
        <Panel title="Next live classes" subtitle="Join your scheduled sessions" lucideIcon={Video} col="col-12 col-lg-6" to="/student/live-classes">
          <ClassList rows={d?.classes} join />
        </Panel>
        <Panel title="My courses" subtitle="Jump into course lessons" lucideIcon={BookOpen} col="col-12 col-lg-6" to="/student/courses">
          {d && (d.courses.length ? (
            <div>
              {d.courses.map((c) => (
                <div key={c.id} className="ds-list-row pointer" onClick={() => navigate(`/student/lessons?course=${c.id}`)}>
                  <div className="min-w-0">
                    <div className="fw-semibold text-truncate" style={{ fontSize: "0.855rem" }}>{c.title}</div>
                    <div className="small text-muted">{c.code} &middot; {c.instructor || "Instructor TBA"}</div>
                  </div>
                  <span className="small text-muted d-inline-flex align-items-center gap-1 flex-shrink-0">
                    {c.lessons} lessons <ChevronRight size={14} />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-empty-inline">You are not enrolled in any course yet.</div>
          ))}
        </Panel>
      </div>

      <div className="row g-3">
        <Panel title="Upcoming exams" lucideIcon={FileCheck2} col="col-12 col-lg-6" to="/student/exams">
          <ExamList rows={d?.exams} />
        </Panel>
        <Panel title="My latest results" lucideIcon={Award} col="col-12 col-lg-6" to="/student/exams">
          <ResultList rows={d?.results} />
        </Panel>
      </div>
    </div>
  );
}
