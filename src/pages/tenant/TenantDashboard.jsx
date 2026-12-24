/* =============================================================================
 * FILE    : src/pages/tenant/TenantDashboard.jsx   (route /tenant/dashboard)
 * PURPOSE : Institute manager dashboard - people, courses, attendance rate,
 *           staffing alerts, upcoming classes, exams, and latest results.
 * API     : GET /api/dashboard (tenant builder)       PERMS : 9
 * ========================================================================== */
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Users,
  Video,
} from "lucide-react";
import { num } from "../../utils/format.js";
import { useDashboard, DashHead, QuickActions, KpiTile, Panel, ClassList, ExamList, ResultList, EnrollmentChart } from "../../features/dashboard/widgets.jsx";
import { pctText } from "../../features/lms/shared.jsx";

export default function TenantDashboard() {
  const navigate = useNavigate();
  const { d, error, load } = useDashboard();
  const k = d?.kpi || {};
  const att = k.attendance_month;
  return (
    <div>
      <DashHead
        title="Institute Overview"
        subtitle="Track enrollment, attendance, upcoming sessions, and academic results"
        d={d}
        load={load}
        error={error}
      />

      <QuickActions
        items={[
          { label: "Courses", icon: BookOpen, to: "/tenant/courses" },
          { label: "Students", icon: GraduationCap, to: "/tenant/students" },
          { label: "Instructors", icon: Users, to: "/tenant/instructors" },
          { label: "Attendance", icon: ClipboardCheck, to: "/tenant/attendance" },
          { label: "Live classes", icon: Video, to: "/tenant/live-classes" },
          { label: "Exams & results", icon: FileCheck2, to: "/tenant/exams" },
        ]}
      />

      <div className="row g-3 mb-3">
        <KpiTile lucideIcon={GraduationCap} label="Students" value={d && num(k.students)} sub={d && `${num(k.parents)} parents`} cls="kpi-success" to="/tenant/students" />
        <KpiTile lucideIcon={Users} label="Instructors" value={d && num(k.instructors)} to="/tenant/instructors" />
        <KpiTile lucideIcon={BookOpen} label="Active courses" value={d && num(k.courses)} to="/tenant/courses" />
        <KpiTile
          lucideIcon={ClipboardCheck}
          label="Attendance this month"
          value={d && pctText(att)}
          cls={att === null || att === undefined ? "" : att >= 75 ? "kpi-success" : "kpi-danger"}
          to="/tenant/attendance"
        />
      </div>

      <div className="row g-3 mb-3">
        <Panel title="Upcoming live classes" subtitle="Next scheduled sessions" lucideIcon={Video} col="col-12 col-lg-4" to="/tenant/live-classes">
          <ClassList rows={d?.classes} />
        </Panel>
        <Panel title="Upcoming exams" subtitle="Scheduled assessments" lucideIcon={FileCheck2} col="col-12 col-lg-4" to="/tenant/exams">
          <ExamList rows={d?.exams} />
        </Panel>
        <Panel title="Latest results" subtitle="Recently graded exams" lucideIcon={Award} col="col-12 col-lg-4" to="/tenant/exams">
          <ResultList rows={d?.results} showStudent />
        </Panel>
      </div>

      <div className="row g-3">
        <Panel title="Students per course" subtitle="Current active enrollment" lucideIcon={BookOpen} col="col-12 col-lg-7" to="/tenant/courses">
          {d && <EnrollmentChart rows={d.chart} id="tenant_enroll_chart" />}
        </Panel>
        <Panel
          title="Courses needing an instructor"
          subtitle="Assign faculty to keep schedules active"
          lucideIcon={AlertTriangle}
          col="col-12 col-lg-5"
          to="/tenant/courses"
          toLabel="Assign"
        >
          {d && (d.unassigned.length ? (
            <div>
              {d.unassigned.map((c) => (
                <div key={c.id} className="ds-list-row pointer" onClick={() => navigate("/tenant/courses")}>
                  <div className="min-w-0">
                    <span className="ui-code me-2">{c.code}</span>
                    <span className="fw-medium" style={{ fontSize: "0.855rem" }}>{c.title}</span>
                  </div>
                  <span className="badge-status warn flex-shrink-0">Unassigned</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="ds-empty-inline">
              <CheckCircle2 size={22} className="text-success" />
              <span>Every active course has an instructor assigned.</span>
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}
