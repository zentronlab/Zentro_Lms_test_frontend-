/* =============================================================================
 * FILE    : src/pages/instructor/InstructorDashboard.jsx
 * PURPOSE : Instructor dashboard - quick actions, actionable teaching tasks,
 *           upcoming live classes, exams, and course enrollment overview.
 * API     : GET /api/dashboard (instructor builder)   PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Plus,
  Video,
} from "lucide-react";
import { num } from "../../utils/format.js";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  useDashboard,
  DashHead,
  QuickActions,
  KpiTile,
  Panel,
  ClassList,
  ExamList,
  EnrollmentChart,
} from "../../features/dashboard/widgets.jsx";
import { fmtDateTime } from "../../features/lms/shared.jsx";

export default function InstructorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  const firstName = user?.name?.split(" ")[0] || "Instructor";
  const pendingAttCount = d?.pendingAttendance?.length || 0;
  const pendingMarkCount = d?.pendingMarks?.length || 0;
  const totalPending = pendingAttCount + pendingMarkCount;

  return (
    <div>
      <DashHead
        title={`Good day, ${firstName}`}
        subtitle="Manage your classes, track attendance, review exams, and monitor student progress"
        d={d}
        load={load}
        error={error}
        actions={
          <button
            type="button"
            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
            onClick={() => navigate("/instructor/live-classes")}
          >
            <Plus size={15} strokeWidth={2.2} />
            <span>Schedule Class</span>
          </button>
        }
      />

      <QuickActions
        items={[
          { label: "Mark attendance", icon: ClipboardCheck, to: "/instructor/attendance" },
          { label: "Manage lessons", icon: BookMarked, to: "/instructor/lessons" },
          { label: "Exams & marks", icon: FileCheck2, to: "/instructor/exams" },
          { label: "My courses", icon: BookOpen, to: "/instructor/courses" },
          { label: "My students", icon: GraduationCap, to: "/instructor/students" },
        ]}
      />

      {totalPending > 0 && (
        <div className="ds-attention-bar mb-3">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <span className="ds-attention-icon"><AlertCircle size={16} strokeWidth={2} /></span>
            <span className="small">
              <strong>{totalPending} pending task{totalPending > 1 ? "s" : ""}:</strong>{" "}
              {pendingAttCount > 0 && `${pendingAttCount} class attendance${pendingAttCount > 1 ? "s" : ""}`}
              {pendingAttCount > 0 && pendingMarkCount > 0 && " and "}
              {pendingMarkCount > 0 && `${pendingMarkCount} exam grading item${pendingMarkCount > 1 ? "s" : ""}`}
              {" "}need your attention.
            </span>
          </div>
          {pendingAttCount > 0 ? (
            <button
              type="button"
              className="btn btn-sm btn-warning fw-semibold flex-shrink-0"
              onClick={() => navigate(`/instructor/attendance?class=${d.pendingAttendance[0].id}`)}
            >
              Mark next
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-warning fw-semibold flex-shrink-0"
              onClick={() => navigate("/instructor/exams")}
            >
              Grade exams
            </button>
          )}
        </div>
      )}

      <div className="row g-3 mb-3">
        <KpiTile lucideIcon={BookOpen} label="My courses" value={d && num(k.courses)} sub="Active assigned" to="/instructor/courses" />
        <KpiTile lucideIcon={GraduationCap} label="My students" value={d && num(k.students)} sub="Across courses" cls="kpi-success" to="/instructor/students" />
        <KpiTile lucideIcon={BookMarked} label="Lessons" value={d && num(k.lessons)} sub="Published materials" to="/instructor/lessons" />
        <KpiTile
          lucideIcon={Video}
          label="Classes today"
          value={d && num(k.classes_today)}
          sub="Scheduled live"
          cls={k.classes_today ? "kpi-warning" : ""}
          to="/instructor/live-classes"
        />
      </div>

      <div className="row g-3 mb-3">
        <Panel
          title="Attendance not marked"
          subtitle={pendingAttCount ? `${pendingAttCount} past session${pendingAttCount > 1 ? "s" : ""} awaiting submission` : "All sessions up to date"}
          lucideIcon={ClipboardCheck}
          col="col-12 col-lg-6"
          to="/instructor/attendance"
          toLabel="Open roster"
        >
          {d && (pendingAttCount ? (
            <div>
              {d.pendingAttendance.map((c) => (
                <div key={c.id} className="ds-list-row ds-list-row-hover">
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    <span className="ds-list-icon warn"><ClipboardCheck size={15} strokeWidth={1.85} /></span>
                    <div className="min-w-0">
                      <div className="fw-semibold text-truncate" style={{ fontSize: "0.855rem" }}>{c.title}</div>
                      <div className="small text-muted">{c.course_code} &middot; {fmtDateTime(c.start_at)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary flex-shrink-0"
                    onClick={() => navigate(`/instructor/attendance?class=${c.id}`)}
                  >
                    Mark
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-empty-inline ds-empty-box">
              <CheckCircle2 size={22} className="text-success" />
              <span className="fw-medium">All attendance is marked</span>
              <span className="small text-muted">You're completely caught up on past classes.</span>
            </div>
          ))}
        </Panel>

        <Panel
          title="Exams waiting for marks"
          subtitle={pendingMarkCount ? `${pendingMarkCount} offline exam${pendingMarkCount > 1 ? "s" : ""} need grading` : "All grading completed"}
          lucideIcon={FileCheck2}
          col="col-12 col-lg-6"
          to="/instructor/exams"
          toLabel="Grade all"
        >
          {d && (pendingMarkCount ? (
            <div>
              {d.pendingMarks.map((x) => (
                <div key={x.id} className="ds-list-row ds-list-row-hover pointer" onClick={() => navigate("/instructor/exams")}>
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    <span className="ds-list-icon warn"><FileCheck2 size={15} strokeWidth={1.85} /></span>
                    <div className="min-w-0">
                      <div className="fw-semibold text-truncate" style={{ fontSize: "0.855rem" }}>{x.title}</div>
                      <div className="small text-muted">{x.course_code} &middot; {fmtDateTime(x.start_at, false)}</div>
                    </div>
                  </div>
                  <span className="badge-status warn flex-shrink-0">{x.pending} pending</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-empty-inline ds-empty-box">
              <CheckCircle2 size={22} className="text-success" />
              <span className="fw-medium">No marks pending</span>
              <span className="small text-muted">All offline exams have been graded.</span>
            </div>
          ))}
        </Panel>
      </div>

      <div className="row g-3 mb-3">
        <Panel
          title="My upcoming classes"
          subtitle="Join live sessions directly"
          lucideIcon={Video}
          col="col-12 col-lg-6"
          to="/instructor/live-classes"
        >
          <ClassList rows={d?.classes} join />
        </Panel>
        <Panel
          title="My upcoming exams"
          subtitle="Scheduled assessments"
          lucideIcon={FileCheck2}
          col="col-12 col-lg-6"
          to="/instructor/exams"
        >
          <ExamList rows={d?.exams} />
        </Panel>
      </div>

      <div className="row g-3">
        <Panel
          title="Students per course"
          subtitle="Enrollment breakdown across your active courses"
          lucideIcon={BookOpen}
          col="col-12"
          to="/instructor/courses"
          toLabel="View courses"
        >
          {d && <EnrollmentChart rows={d.chart} id="ins_enroll_chart" />}
        </Panel>
      </div>
    </div>
  );
}
