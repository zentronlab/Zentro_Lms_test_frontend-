/* =============================================================================
 * FILE    : src/pages/admin/AdminDashboard.jsx   (route /admin/dashboard)
 * PURPOSE : Main Admin dashboard - whole system: users per role, permission
 *           groups (with shortcut to edit them), courses, classes, exams.
 * API     : GET /api/dashboard (admin builder)        PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import { num } from "../../utils/format.js";
import { useDashboard, DashHead, KpiTile, Panel, ClassList, ExamList, EnrollmentChart } from "../../features/dashboard/widgets.jsx";
import { Badge } from "../../features/lms/shared.jsx";

const ROLE_ICON = { admin: "fa-user-shield", tenant: "fa-building-user", instructor: "fa-chalkboard-user", student: "fa-user-graduate", parent: "fa-people-roof" };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  return (
    <div>
      <DashHead title="Admin Overview" d={d} load={load} error={error} />
      <div className="row g-3 mb-3">
        <KpiTile icon="fa-building-user" label="Tenants" value={d && num(k.tenant || 0)} sub="institute managers" to="/admin/users" />
        <KpiTile icon="fa-chalkboard-user" label="Instructors" value={d && num(k.instructor || 0)} sub="active" to="/admin/users" />
        <KpiTile icon="fa-user-graduate" label="Students" value={d && num(k.student || 0)} sub={d && `${num(k.enrollments)} enrollments`} cls="kpi-success" to="/admin/users" />
        <KpiTile icon="fa-people-roof" label="Parents" value={d && num(k.parent || 0)} sub="linked to students" to="/admin/users" />
        <KpiTile icon="fa-book" label="Active courses" value={d && num(k.courses)} to="/admin/courses" />
        <KpiTile icon="fa-video" label="Classes this week" value={d && num(k.classes_week)} to="/admin/live-classes" />
        <KpiTile icon="fa-file-pen" label="Published exams" value={d && num(k.exams_open)} cls="kpi-warning" to="/admin/exams" />
        <KpiTile icon="fa-user-shield" label="Main admins" value={d && num(k.admin || 0)} />
      </div>
      <div className="row g-3 mb-3">
        <Panel title="Permission groups" icon="fas fa-shield-halved" col="col-12 col-lg-7" to="/admin/permission-groups" toLabel="Manage">
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead><tr><th>Group</th><th>Role</th><th className="text-center">Users</th><th className="text-center">Permissions</th><th className="text-center">Status</th></tr></thead>
              <tbody>
                {(d?.groups || []).map((g) => (
                  <tr key={g.id} className="pointer" onClick={() => navigate("/admin/permission-groups")}>
                    <td className="fw-semibold"><i className={`fas ${ROLE_ICON[g.role]} me-2 text-muted`} />{g.name}{g.is_system && <span className="small text-muted ms-1">(compulsory)</span>}</td>
                    <td className="text-capitalize">{g.role}</td>
                    <td className="text-center">{g.users}</td>
                    <td className="text-center">{g.role === "admin" ? "All" : g.permissions}</td>
                    <td className="text-center"><Badge value={g.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Students per course" icon="fas fa-chart-column" col="col-12 col-lg-5">
          {d && <EnrollmentChart rows={d.chart} id="admin_enroll_chart" />}
        </Panel>
      </div>
      <div className="row g-3">
        <Panel title="Upcoming live classes" icon="fas fa-video" col="col-12 col-lg-4" to="/admin/live-classes"><ClassList rows={d?.classes} /></Panel>
        <Panel title="Upcoming exams" icon="fas fa-file-pen" col="col-12 col-lg-4" to="/admin/exams"><ExamList rows={d?.exams} /></Panel>
        <Panel title="Newest users" icon="fas fa-user-plus" col="col-12 col-lg-4" to="/admin/users">
          <ul className="list-unstyled mb-0">
            {(d?.recentUsers || []).map((u) => (
              <li key={u.id} className="d-flex justify-content-between border-bottom py-2">
                <div className="min-w-0"><div className="fw-semibold text-truncate">{u.name}</div><div className="small text-muted text-truncate">{u.email}</div></div>
                <span className="small text-muted text-nowrap"><i className={`fas ${ROLE_ICON[u.role]} me-1`} />{u.grp}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
