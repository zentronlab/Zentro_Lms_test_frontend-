/* =============================================================================
 * FILE    : src/pages/tenant/TenantDashboard.jsx   (route /tenant/dashboard)
 * PURPOSE : Tenant (institute manager) dashboard - people, courses, attendance
 *           this month, courses without an instructor, classes, exams, results.
 * API     : GET /api/dashboard (tenant builder)       PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import { num } from "../../utils/format.js";
import { useDashboard, DashHead, KpiTile, Panel, ClassList, ExamList, ResultList, EnrollmentChart } from "../../features/dashboard/widgets.jsx";
import { pctText } from "../../features/lms/shared.jsx";

export default function TenantDashboard() {
  const navigate = useNavigate();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  const att = k.attendance_month;
  return (
    <div>
      <DashHead title="Institute Overview" d={d} load={load} error={error} />
      <div className="row g-3 mb-3">
        <KpiTile icon="fa-chalkboard-user" label="Instructors" value={d && num(k.instructors)} to="/tenant/users" />
        <KpiTile icon="fa-user-graduate" label="Students" value={d && num(k.students)} sub={d && `${num(k.parents)} parents`} cls="kpi-success" to="/tenant/users" />
        <KpiTile icon="fa-book" label="Active courses" value={d && num(k.courses)} to="/tenant/courses" />
        <KpiTile icon="fa-clipboard-user" label="Attendance this month" value={d && pctText(att)}
          cls={att === null || att === undefined ? "" : att >= 75 ? "kpi-success" : "kpi-danger"} to="/tenant/attendance" />
      </div>
      <div className="row g-3 mb-3">
        <Panel title="Students per course" icon="fas fa-chart-column" col="col-12 col-lg-7">
          {d && <EnrollmentChart rows={d.chart} id="tenant_enroll_chart" />}
        </Panel>
        <Panel title="Courses without an instructor" icon="fas fa-triangle-exclamation text-danger" col="col-12 col-lg-5" to="/tenant/courses">
          {d && (d.unassigned.length ? (
            <ul className="list-unstyled mb-0">
              {d.unassigned.map((c) => <li key={c.id} className="border-bottom py-2 pointer" onClick={() => navigate("/tenant/courses")}><b>{c.code}</b> {c.title}</li>)}
            </ul>
          ) : <div className="text-center text-muted py-4 small"><i className="fas fa-circle-check text-success me-1" />Every course has an instructor.</div>)}
        </Panel>
      </div>
      <div className="row g-3">
        <Panel title="Upcoming live classes" icon="fas fa-video" col="col-12 col-lg-4" to="/tenant/live-classes"><ClassList rows={d?.classes} /></Panel>
        <Panel title="Upcoming exams" icon="fas fa-file-pen" col="col-12 col-lg-4" to="/tenant/exams"><ExamList rows={d?.exams} /></Panel>
        <Panel title="Latest results" icon="fas fa-square-poll-vertical" col="col-12 col-lg-4" to="/tenant/exams"><ResultList rows={d?.results} showStudent /></Panel>
      </div>
    </div>
  );
}
