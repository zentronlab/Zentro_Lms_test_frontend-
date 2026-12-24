/* =============================================================================
 * FILE    : src/pages/admin/AdminDashboard.jsx   (route /admin/dashboard)
 * PURPOSE : Main Admin dashboard - whole system overview, roles, courses,
 *           upcoming classes, exams, permission groups, and recent users.
 * API     : GET /api/dashboard (admin builder)        PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Building2,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import { num } from "../../utils/format.js";
import { useDashboard, DashHead, QuickActions, KpiTile, Panel, ClassList, ExamList, EnrollmentChart } from "../../features/dashboard/widgets.jsx";
import { Badge } from "../../features/lms/shared.jsx";

const ROLE_ICON = { admin: "fa-user-shield", tenant: "fa-building-user", instructor: "fa-chalkboard-user", student: "fa-user-graduate", parent: "fa-people-roof" };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  return (
    <div>
      <DashHead
        title="Admin Overview"
        subtitle="System-wide academic activity, users, courses, and assessments"
        d={d}
        load={load}
        error={error}
      />

      <QuickActions
        items={[
          { label: "Manage courses", icon: BookOpen, to: "/admin/courses" },
          { label: "Students", icon: GraduationCap, to: "/admin/students" },
          { label: "Instructors", icon: Users, to: "/admin/instructors" },
          { label: "Live classes", icon: Video, to: "/admin/live-classes" },
          { label: "Exams & results", icon: FileCheck2, to: "/admin/exams" },
          { label: "Permission groups", icon: ShieldCheck, to: "/admin/permission-groups" },
        ]}
      />

      <div className="row g-3 mb-3">
        <KpiTile lucideIcon={GraduationCap} label="Students" value={d && num(k.student || 0)} sub={d && `${num(k.enrollments)} enrollments`} cls="kpi-success" to="/admin/students" />
        <KpiTile lucideIcon={Users} label="Instructors" value={d && num(k.instructor || 0)} sub={d && `${num(k.parent || 0)} parents linked`} to="/admin/instructors" />
        <KpiTile lucideIcon={BookOpen} label="Active courses" value={d && num(k.courses)} sub={d && `${num(k.classes_week)} classes this week`} to="/admin/courses" />
        <KpiTile lucideIcon={FileCheck2} label="Published exams" value={d && num(k.exams_open)} sub={d && `${num(k.tenant || 0)} institute tenants`} cls="kpi-warning" to="/admin/exams" />
      </div>

      <div className="row g-3 mb-3">
        <Panel
          title="Upcoming live classes"
          subtitle="Scheduled sessions across courses"
          lucideIcon={Video}
          col="col-12 col-lg-6"
          to="/admin/live-classes"
        >
          <ClassList rows={d?.classes} />
        </Panel>
        <Panel
          title="Upcoming exams"
          subtitle="Published and scheduled assessments"
          lucideIcon={FileCheck2}
          col="col-12 col-lg-6"
          to="/admin/exams"
        >
          <ExamList rows={d?.exams} />
        </Panel>
      </div>

      <div className="row g-3 mb-3">
        <Panel
          title="Permission groups"
          subtitle="Role-based access control summary"
          lucideIcon={ShieldCheck}
          col="col-12 col-lg-7"
          to="/admin/permission-groups"
          toLabel="Manage"
        >
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Group</th>
                  <th>Role</th>
                  <th className="text-center">Users</th>
                  <th className="text-center">Permissions</th>
                  <th className="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {(d?.groups || []).map((g) => (
                  <tr key={g.id} className="pointer" onClick={() => navigate("/admin/permission-groups")}>
                    <td className="fw-semibold">
                      <i className={`fas ${ROLE_ICON[g.role]} me-2 text-muted`} />
                      {g.name}
                      {g.is_system && <span className="small text-muted fw-normal ms-1">(system)</span>}
                    </td>
                    <td className="text-capitalize text-muted">{g.role}</td>
                    <td className="text-center" style={{ fontVariantNumeric: "tabular-nums" }}>{g.users}</td>
                    <td className="text-center" style={{ fontVariantNumeric: "tabular-nums" }}>{g.role === "admin" ? "All" : g.permissions}</td>
                    <td className="text-center"><Badge value={g.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel
          title="Students per course"
          subtitle="Enrollment distribution across active courses"
          lucideIcon={Building2}
          col="col-12 col-lg-5"
          to="/admin/courses"
          toLabel="Courses"
        >
          {d && <EnrollmentChart rows={d.chart} id="admin_enroll_chart" />}
        </Panel>
      </div>

      <div className="row g-3">
        <Panel
          title="Recently added users"
          subtitle="Latest accounts created in the system"
          lucideIcon={UserPlus}
          col="col-12"
          to="/admin/users"
          toLabel="All users"
        >
          <div className="row g-2">
            {(d?.recentUsers || []).map((u) => (
              <div key={u.id} className="col-12 col-md-6 col-xl-4">
                <div className="d-flex justify-content-between align-items-center p-2 px-3 rounded border" style={{ borderColor: "var(--app-border)" }}>
                  <div className="min-w-0 me-2">
                    <div className="fw-semibold text-truncate" style={{ fontSize: "0.84rem" }}>{u.name}</div>
                    <div className="small text-muted text-truncate">{u.email}</div>
                  </div>
                  <span className="badge-status info flex-shrink-0 text-capitalize">{u.grp || u.role}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
