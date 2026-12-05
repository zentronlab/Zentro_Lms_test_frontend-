/* =============================================================================
 * FILE    : src/pages/settings/ProfilePage.jsx   (routes /profile, /profile/:id)
 * PURPOSE : Full User Profile page:
 *             - /profile     : logged-in user's own profile (details, role data,
 *                              access, edit own details, security, appearance)
 *             - /profile/:id : permitted user's full profile (Main Admin sees
 *                              every user; Tenant sees instructors/students/
 *                              parents; Instructor sees own courses' students;
 *                              Student/Parent see own/linked profiles)
 * API     : GET /api/settings/profile
 *           GET /api/settings/profile/:id
 *           PUT /api/settings/profile
 *           PUT /api/settings/profile/password
 *           POST /api/settings/profile/reset-password
 * ========================================================================== */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { profileService } from "../../services/settingsService.js";
import { PERM, canViewProfile, isStaffRole } from "../../utils/permissions.js";
import { dmy } from "../../utils/format.js";
import { ErrorCard, TableSkeleton } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import FormModal, { FormField } from "../../components/modals/FormModal.jsx";
import AccentSwatches from "../../components/layout/AccentSwatches.jsx";
import { Avatar, RoleChip, Stats, toneOf } from "../../components/common/Cells.jsx";
import { PageHead, Badge, opts } from "../../features/lms/shared.jsx";
import { ageOf } from "../../features/people/common.jsx";

const SHOW_RESET_PASSWORD = false;
const MIN_PASSWORD_LENGTH = 6;
const GENDERS = ["Male", "Female", "Other"];
const RELATIONS = ["Father", "Mother", "Guardian", "Brother", "Sister", "Other"];

const MODULE_META = {
  Dashboard: "fas fa-gauge",
  Courses: "fas fa-book-open",
  Enrollment: "fas fa-user-plus",
  Lessons: "fas fa-layer-group",
  "Live Classes": "fas fa-video",
  Attendance: "fas fa-clipboard-user",
  Exams: "fas fa-file-pen",
  Batches: "fas fa-people-roof",
  Students: "fas fa-user-graduate",
  Instructors: "fas fa-chalkboard-user",
  Integrations: "fas fa-plug",
  "Users List": "fas fa-users",
  Users: "fas fa-users",
  "Permission Group": "fas fa-shield-halved",
  Notifications: "fas fa-bell",
  Profiles: "fas fa-id-badge",
};

const pctText = (v) => (v === null || v === undefined ? "--" : `${v}%`);

export default function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, can, refresh } = useAuth();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // "edit" | "reset" | null

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await profileService.get(id);
      setDetails(r.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const afterOwnSave = () => {
    load();
    refresh?.().catch(() => {});
  };

  const access = useMemo(() => {
    const list = details?.permissions || [];
    const grouped = [];
    const idx = {};
    list.forEach((p) => {
      if (idx[p.name] === undefined) {
        idx[p.name] = grouped.length;
        grouped.push({ label: p.name, icon: MODULE_META[p.name] || "fas fa-shield-halved", actions: [] });
      }
      grouped[idx[p.name]].actions.push(p.action);
    });
    return grouped;
  }, [details]);

  const pageTitle = details?.is_self === false ? `${details.name || "User"} - Profile` : "My Profile";

  if (error) {
    return (
      <>
        <PageHead title="Profile" actions={id ? <button type="button" className="ui-tool-btn" onClick={() => navigate(-1)}><i className="fas fa-arrow-left" />Back</button> : null} />
        <ErrorCard message={error} />
      </>
    );
  }
  if (loading && !details) {
    return (
      <>
        <PageHead title="Profile" />
        <div className="card"><TableSkeleton rows={5} /></div>
      </>
    );
  }

  const d = details || {};
  const isSelf = Boolean(d.is_self);
  const sp = d.student_profile || {};
  const ip = d.instructor_profile || {};

  const manageUrl = (() => {
    if (isSelf || !user?.role || !isStaffRole(user.role)) return null;
    if (d.role === "student" && can(PERM.STUDENT.edit)) return `/${user.role}/students?edit=${d.id}`;
    if (d.role === "instructor" && can(PERM.INSTRUCTOR.edit) && user.role !== "instructor") return `/${user.role}/instructors?edit=${d.id}`;
    if (can(PERM.USERS.edit) && (user.role === "admin" || d.role !== "admin") && user.role !== "instructor") {
      return `/${user.role}/users?edit=${d.id}`;
    }
    return null;
  })();

  const info = [
    ["fas fa-user", "Full name", d.name],
    ["fas fa-at", "Username / email", d.email],
    ["fas fa-phone", "Phone", d.phone || "--"],
    ...(d.address !== null && d.address !== undefined ? [["fas fa-location-dot", "Address", d.address || "--"]] : []),
    ["fas fa-calendar-check", "Joined on", d.jdate ? dmy(d.jdate) : "--"],
    ...(d.rdate ? [["fas fa-calendar-xmark", "Left on", dmy(d.rdate)]] : []),
    ["fas fa-shield-halved", "Permission group", d.perm_name],
    ["fas fa-circle-dot", "Status", d.status],
  ];

  const showAccessCard = isSelf || user?.role === "admin" || user?.role === "tenant";

  return (
    <>
      <PageHead
        title={pageTitle}
        subtitle={isSelf ? "Your account, role details, access and preferences" : `${d.role_label || d.role} profile and activity details`}
        actions={id ? (
          <button type="button" className="ui-tool-btn" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left" />Back
          </button>
        ) : null}
      />

      <div className="ui-profile-hero">
        <div className="ui-profile-cover" />
        <div className="ui-profile-body">
          <Avatar name={d.name} size={96} />
          <div className="min-w-0 ui-profile-info">
            <div className="ui-profile-name">{d.name}</div>
            <div className="ui-profile-mail"><i className="fas fa-at me-1" />{d.email}</div>
            <div className="ui-profile-tags">
              {d.role && <RoleChip role={d.role} />}
              <span className="ui-count"><i className="fas fa-shield-halved" />{d.perm_name}</span>
              {sp.admission_no && <span className="ui-code">{sp.admission_no}</span>}
              {ip.employee_code && <span className="ui-code">{ip.employee_code}</span>}
              <Badge value={d.status} />
            </div>
          </div>
          <div className="ui-profile-actions">
            {d.can_edit_own && (
              <button type="button" className="btn btn-outline-primary ui-add-btn" onClick={() => setModal("edit")}>
                <i className="fas fa-pen" /><span>Edit profile</span>
              </button>
            )}
            {manageUrl && (
              <button type="button" className="btn btn-warning ui-add-btn" onClick={() => navigate(manageUrl)}>
                <i className="fas fa-pen-to-square" /><span>Manage user</span>
              </button>
            )}
            {isSelf && (
              <button
                type="button"
                className="btn btn-primary ui-add-btn"
                onClick={() => {
                  const el = document.getElementById("security");
                  el?.scrollIntoView({ behavior: "smooth", block: "start" });
                  el?.querySelector("input")?.focus({ preventScroll: true });
                }}
              >
                <i className="fas fa-key" /><span>Change password</span>
              </button>
            )}
            {isSelf && SHOW_RESET_PASSWORD && (
              <button type="button" className="ui-tool-btn" onClick={() => setModal("reset")}>
                <i className="fas fa-rotate-left" />Reset password
              </button>
            )}
          </div>
        </div>
      </div>

      {d.role === "student" && (
        <Stats items={[
          { icon: "fas fa-book-open", label: "Enrolled courses", value: d.courses?.length ?? 0, tone: "blue" },
          { icon: "fas fa-layer-group", label: "Batches", value: d.batches?.length ?? 0, tone: "violet" },
          { icon: "fas fa-clipboard-check", label: "Attendance rate", value: pctText(d.attendance_summary?.rate), tone: "teal" },
          { icon: "fas fa-award", label: "Exam average", value: pctText(d.exam_summary?.avg_percentage), tone: "orange" },
        ]} />
      )}

      {d.role === "instructor" && (
        <Stats items={[
          { icon: "fas fa-book-open", label: "Courses taught", value: d.stats?.courses ?? 0, tone: "blue" },
          { icon: "fas fa-layer-group", label: "Batches taught", value: d.stats?.batches ?? 0, tone: "violet" },
          { icon: "fas fa-user-graduate", label: "Students", value: d.stats?.students ?? 0, tone: "teal" },
          { icon: "fas fa-video", label: "Upcoming classes", value: d.stats?.upcoming_classes ?? 0, tone: "orange" },
        ]} />
      )}

      {d.role === "parent" && (
        <Stats items={[
          { icon: "fas fa-children", label: "Linked children", value: d.stats?.children ?? 0, tone: "teal" },
          { icon: "fas fa-book-open", label: "Children's courses", value: d.stats?.courses ?? 0, tone: "blue" },
        ]} />
      )}

      {(d.role === "admin" || d.role === "tenant") && d.summary && (
        <Stats items={[
          { icon: "fas fa-users", label: "Active users", value: d.summary.active_users ?? 0, tone: "blue" },
          { icon: "fas fa-user-graduate", label: "Students", value: d.summary.active_students ?? 0, tone: "teal" },
          { icon: "fas fa-chalkboard-user", label: "Instructors", value: d.summary.active_instructors ?? 0, tone: "violet" },
          { icon: "fas fa-book-open", label: "Active courses", value: d.summary.active_courses ?? 0, tone: "orange" },
        ]} />
      )}

      <div className="row g-3">
        <div className={`col-12 ${isSelf ? "col-xl-7" : "col-xl-6"} d-flex flex-column gap-3`}>
          <div className="card"><div className="card-body">
            <div className="ui-card-title"><i className="fas fa-id-card" />Account & personal details</div>
            <div className="ui-info-grid">
              {info.map(([icon, label, value]) => (
                <div className="ui-info" key={label}>
                  <span className={`ui-icon-tile tone-${toneOf(label)}`}><i className={icon} /></span>
                  <div className="min-w-0"><div className="ui-info-label">{label}</div><div className="ui-info-value">{value}</div></div>
                </div>
              ))}
            </div>
            {isSelf && !d.can_edit_own && (
              <div className="small text-muted mt-3"><i className="fas fa-circle-info me-1" />To change these details, ask your administrator.</div>
            )}
          </div></div>

          {d.role === "student" && <StudentAcademicCards data={d} viewer={user} />}
          {d.role === "instructor" && <InstructorDetailCards data={d} />}
          {d.role === "parent" && <ParentDetailCards data={d} viewer={user} />}

          {showAccessCard && (
            <div className="card"><div className="card-body">
              <div className="ui-card-title"><i className="fas fa-unlock-keyhole" />{isSelf ? "My access" : "Permissions & access"}</div>
              {!access.length ? <div className="text-muted small">No permissions are assigned to this group yet.</div> : (
                <div className="ui-access-list">
                  {access.map((m) => (
                    <div className="ui-access" key={m.label}>
                      <span className={`ui-icon-tile tone-${toneOf(m.label)}`} style={{ width: 30, height: 30, flexBasis: 30, fontSize: ".75rem" }}><i className={m.icon} /></span>
                      <span className="ui-access-name">{m.label}</span>
                      <span className="ui-access-acts">{m.actions.map((a) => <span key={a} className="ui-mod-chip">{a}</span>)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div></div>
          )}
        </div>

        <div className={`col-12 ${isSelf ? "col-xl-5" : "col-xl-6"} d-flex flex-column gap-3`}>
          {d.role === "student" && <StudentRecordsCards data={d} viewer={user} />}
          {d.role === "instructor" && <InstructorCoursesCards data={d} />}
          {d.role === "parent" && <ParentCoursesCards data={d} viewer={user} />}
          {isSelf && <SecurityCard onSaved={afterOwnSave} />}
          {isSelf && <AppearanceCard />}
        </div>
      </div>

      {modal === "edit" && isSelf && (
        <EditOwnProfileModal details={d} onClose={() => setModal(null)} onSaved={afterOwnSave} />
      )}
      {modal === "reset" && isSelf && (
        <ResetPasswordForm phone={d.phone} onClose={() => setModal(null)} onSaved={afterOwnSave} />
      )}
    </>
  );
}

function StudentAcademicCards({ data, viewer }) {
  const sp = data.student_profile || {};
  const studentInfo = [
    ["fas fa-id-badge", "Admission no.", sp.admission_no || "--"],
    ["fas fa-cake-candles", "Date of birth", sp.dob ? `${dmy(sp.dob)} (${ageOf(sp.dob)} yrs)` : "--"],
    ["fas fa-venus-mars", "Gender", sp.gender || "--"],
    ["fas fa-people-roof", "Guardian", sp.guardian_name ? `${sp.guardian_name}${sp.guardian_relation ? ` (${sp.guardian_relation})` : ""}` : "--"],
    ["fas fa-phone-volume", "Guardian phone", sp.guardian_phone || "--"],
    ...(sp.notes ? [["fas fa-note-sticky", "Notes", sp.notes]] : []),
  ];

  return (
    <>
      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-user-graduate" />Student & guardian details</div>
        <div className="ui-info-grid">
          {studentInfo.map(([icon, label, value]) => (
            <div className="ui-info" key={label}>
              <span className={`ui-icon-tile tone-${toneOf(label)}`}><i className={icon} /></span>
              <div className="min-w-0"><div className="ui-info-label">{label}</div><div className="ui-info-value">{value}</div></div>
            </div>
          ))}
        </div>
      </div></div>

      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-user-shield" />Linked parent accounts</div>
        {!data.parents?.length ? (
          <div className="text-muted small">No parent login linked to this student.</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {data.parents.map((p) => (
              <div key={p.id} className="d-flex align-items-center justify-content-between gap-2 border rounded p-2">
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <Avatar name={p.name} size={36} />
                  <div className="min-w-0">
                    {canViewProfile(viewer, "parent", p.id) ? (
                      <Link to={`/profile/${p.id}`} className="fw-semibold text-decoration-none">{p.name}</Link>
                    ) : (
                      <span className="fw-semibold">{p.name}</span>
                    )}
                    <div className="small text-muted text-truncate">{[p.email, p.phone].filter(Boolean).join(" · ")}</div>
                  </div>
                </div>
                <Badge value={p.status} />
              </div>
            ))}
          </div>
        )}
      </div></div>
    </>
  );
}

function StudentRecordsCards({ data, viewer }) {
  const att = data.attendance_summary || {};
  const ex = data.exam_summary || {};
  return (
    <>
      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-book-open" />Courses & batches</div>
        {!data.courses?.length ? (
          <div className="text-muted small">Not enrolled in any active course.</div>
        ) : (
          <div className="d-flex flex-column gap-2 mb-3">
            {data.courses.map((c) => (
              <div key={c.id} className="border rounded p-2 d-flex justify-content-between align-items-start gap-2">
                <div className="min-w-0">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="ui-code">{c.code}</span>
                    <span className="fw-semibold">{c.title}</span>
                  </div>
                  <div className="small text-muted mt-1">
                    Instructor:{" "}
                    {c.instructor_name ? (
                      canViewProfile(viewer, "instructor", c.instructor_id) ? (
                        <Link to={`/profile/${c.instructor_id}`} className="text-decoration-none fw-semibold">{c.instructor_name}</Link>
                      ) : c.instructor_name
                    ) : "TBA"}
                    {c.enrolled_on && ` · Enrolled ${dmy(c.enrolled_on)}`}
                  </div>
                </div>
                <Badge value={c.status} />
              </div>
            ))}
          </div>
        )}
        {data.batches?.length > 0 && (
          <>
            <div className="small fw-semibold text-muted mb-2"><i className="fas fa-layer-group me-1" />Batches</div>
            <div className="d-flex flex-wrap gap-2">
              {data.batches.map((b) => (
                <span key={b.id} className="ui-aud-chip batches">
                  <i className="fas fa-layer-group" />
                  {b.course_code}: {b.name}
                  {b.instructor_name && (
                    canViewProfile(viewer, "instructor", b.instructor_id) ? (
                      <> (<Link to={`/profile/${b.instructor_id}`} className="text-decoration-none">{b.instructor_name}</Link>)</>
                    ) : ` (${b.instructor_name})`
                  )}
                </span>
              ))}
            </div>
          </>
        )}
      </div></div>

      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-clipboard-user" />Attendance summary</div>
        <div className="d-flex flex-wrap gap-2 mb-2">
          <span className="ui-mod-chip">Total: {att.total ?? 0}</span>
          <span className="ui-mod-chip">Present: {att.present ?? 0}</span>
          <span className="ui-mod-chip">Late: {att.late ?? 0}</span>
          <span className="ui-mod-chip">Excused: {att.excused ?? 0}</span>
          <span className="ui-mod-chip">Absent: {att.absent ?? 0}</span>
        </div>
        {!data.attendance_records?.length ? (
          <div className="text-muted small">No attendance records yet.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm mb-0 align-middle">
              <thead><tr><th>Class</th><th>Course</th><th>Date</th><th className="text-center">Status</th></tr></thead>
              <tbody>
                {data.attendance_records.map((r) => (
                  <tr key={r.id}>
                    <td className="small fw-semibold">{r.live_class_title}</td>
                    <td><span className="ui-code">{r.course_code}</span></td>
                    <td className="small text-nowrap">{dmy(r.start_at)}</td>
                    <td className="text-center"><Badge value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div></div>

      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-file-pen" />Exam results</div>
        <div className="d-flex flex-wrap gap-2 mb-2">
          <span className="ui-mod-chip">Attempts: {ex.total_taken ?? 0}</span>
          <span className="ui-mod-chip">Graded: {ex.graded ?? 0}</span>
          <span className="ui-mod-chip">Passed: {ex.passed ?? 0}</span>
          <span className="ui-mod-chip">Average: {pctText(ex.avg_percentage)}</span>
        </div>
        {!data.exam_results?.length ? (
          <div className="text-muted small">No exam results yet.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm mb-0 align-middle">
              <thead><tr><th>Exam</th><th>Course</th><th>Score</th><th className="text-center">Status</th></tr></thead>
              <tbody>
                {data.exam_results.map((r) => (
                  <tr key={r.id}>
                    <td className="small fw-semibold">{r.title}</td>
                    <td><span className="ui-code">{r.course_code}</span></td>
                    <td className="small text-nowrap">{r.marks !== null && r.marks !== undefined ? `${r.marks} / ${r.total_marks}` : "--"}</td>
                    <td className="text-center"><Badge value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div></div>
    </>
  );
}

function InstructorDetailCards({ data }) {
  const ip = data.instructor_profile || {};
  const info = [
    ["fas fa-id-badge", "Employee code", ip.employee_code || "--"],
    ["fas fa-graduation-cap", "Qualification", ip.qualification || "--"],
    ["fas fa-star", "Specialization", ip.specialization || "--"],
    ["fas fa-briefcase", "Experience", ip.experience_years !== null && ip.experience_years !== undefined ? `${Number(ip.experience_years)} years` : "--"],
  ];

  return (
    <div className="card"><div className="card-body">
      <div className="ui-card-title"><i className="fas fa-chalkboard-user" />Instructor profile</div>
      <div className="ui-info-grid">
        {info.map(([icon, label, value]) => (
          <div className="ui-info" key={label}>
            <span className={`ui-icon-tile tone-${toneOf(label)}`}><i className={icon} /></span>
            <div className="min-w-0"><div className="ui-info-label">{label}</div><div className="ui-info-value">{value}</div></div>
          </div>
        ))}
      </div>
      {ip.bio && (
        <div className="mt-3 pt-2 border-top">
          <div className="ui-info-label mb-1"><i className="fas fa-quote-left me-1" />Bio</div>
          <div className="small" style={{ whiteSpace: "pre-line" }}>{ip.bio}</div>
        </div>
      )}
    </div></div>
  );
}

function InstructorCoursesCards({ data }) {
  return (
    <>
      <div className="card"><div className="card-body">
        <div className="ui-card-title"><i className="fas fa-book-open" />Assigned courses & batches</div>
        {!data.courses?.length ? (
          <div className="text-muted small mb-2">No courses assigned yet.</div>
        ) : (
          <div className="d-flex flex-column gap-2 mb-3">
            {data.courses.map((c) => (
              <div key={c.id} className="border rounded p-2 d-flex justify-content-between align-items-start gap-2">
                <div className="min-w-0">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="ui-code">{c.code}</span>
                    <span className="fw-semibold">{c.title}</span>
                  </div>
                  <div className="small text-muted mt-1">
                    {c.students} students · {c.batches} batches · {c.lessons} lessons · {c.upcoming_classes} upcoming classes
                  </div>
                </div>
                <Badge value={c.status} />
              </div>
            ))}
          </div>
        )}
        {data.batches?.length > 0 && (
          <>
            <div className="small fw-semibold text-muted mb-2"><i className="fas fa-layer-group me-1" />Batches taught</div>
            <div className="d-flex flex-wrap gap-2">
              {data.batches.map((b) => (
                <span key={b.id} className="ui-aud-chip batches">
                  <i className="fas fa-layer-group" />
                  {b.course_code}: {b.name} ({b.students}{b.capacity ? `/${b.capacity}` : ""})
                </span>
              ))}
            </div>
          </>
        )}
      </div></div>

      {data.upcoming_classes?.length > 0 && (
        <div className="card"><div className="card-body">
          <div className="ui-card-title"><i className="fas fa-video" />Upcoming live classes</div>
          <div className="table-responsive">
            <table className="table table-sm mb-0 align-middle">
              <thead><tr><th>Class</th><th>Course</th><th>When</th><th>Platform</th></tr></thead>
              <tbody>
                {data.upcoming_classes.map((lc) => (
                  <tr key={lc.id}>
                    <td className="small fw-semibold">{lc.title}</td>
                    <td><span className="ui-code">{lc.course_code}</span></td>
                    <td className="small text-nowrap">{dmy(lc.start_at)}</td>
                    <td className="small">{lc.platform || "Manual"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div></div>
      )}
    </>
  );
}

function ParentDetailCards({ data, viewer }) {
  return (
    <div className="card"><div className="card-body">
      <div className="ui-card-title"><i className="fas fa-children" />Linked children</div>
      {!data.children?.length ? (
        <div className="text-muted small">No students are linked to this parent account.</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {data.children.map((ch) => (
            <div key={ch.id} className="border rounded p-2 d-flex justify-content-between align-items-start gap-2">
              <div className="d-flex align-items-center gap-2 min-w-0">
                <Avatar name={ch.name} size={40} />
                <div className="min-w-0">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    {canViewProfile(viewer, "student", ch.id) ? (
                      <Link to={`/profile/${ch.id}`} className="fw-semibold text-decoration-none">{ch.name}</Link>
                    ) : (
                      <span className="fw-semibold">{ch.name}</span>
                    )}
                    {ch.admission_no && <span className="ui-code">{ch.admission_no}</span>}
                  </div>
                  <div className="small text-muted">{[ch.email, ch.phone].filter(Boolean).join(" · ")}</div>
                  {ch.courses && <div className="small mt-1"><i className="fas fa-book-open me-1 text-muted" />{ch.courses}</div>}
                  {ch.batches && <div className="small text-muted"><i className="fas fa-layer-group me-1" />{ch.batches}</div>}
                </div>
              </div>
              <Badge value={ch.status} />
            </div>
          ))}
        </div>
      )}
    </div></div>
  );
}

function ParentCoursesCards({ data, viewer }) {
  return (
    <div className="card"><div className="card-body">
      <div className="ui-card-title"><i className="fas fa-book-open" />Children's courses</div>
      {!data.courses?.length ? (
        <div className="text-muted small">No active course enrollments found for linked children.</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {data.courses.map((c) => (
            <div key={c.id} className="border rounded p-2 d-flex justify-content-between align-items-start gap-2">
              <div className="min-w-0">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="ui-code">{c.code}</span>
                  <span className="fw-semibold">{c.title}</span>
                </div>
                <div className="small text-muted mt-1">
                  Instructor:{" "}
                  {c.instructor_name ? (
                    canViewProfile(viewer, "instructor", c.instructor_id) ? (
                      <Link to={`/profile/${c.instructor_id}`} className="text-decoration-none fw-semibold">{c.instructor_name}</Link>
                    ) : c.instructor_name
                  ) : "TBA"}
                </div>
              </div>
              <Badge value={c.status} />
            </div>
          ))}
        </div>
      )}
    </div></div>
  );
}

function EditOwnProfileModal({ details, onClose, onSaved }) {
  const sp = details.student_profile || {};
  const ip = details.instructor_profile || {};
  const [form, setForm] = useState({
    name: details.name || "",
    phone: details.phone || "",
    address: details.address || "",
    dob: sp.dob ? String(sp.dob).slice(0, 10) : "",
    gender: sp.gender || "",
    guardian_name: sp.guardian_name || "",
    guardian_relation: sp.guardian_relation || "",
    guardian_phone: sp.guardian_phone || "",
    qualification: ip.qualification || "",
    specialization: ip.specialization || "",
    experience_years: ip.experience_years ?? "",
    bio: ip.bio || "",
  });

  const set = (k) => (e) => {
    const val = e && e.target ? e.target.value : e;
    setForm((f) => ({ ...f, [k]: val }));
  };

  return (
    <FormModal
      show
      onClose={onClose}
      title="Edit My Profile"
      dialogClass="modal-lg modal-fullscreen-sm-down"
      submitLabel="Save changes"
      onSubmit={() => profileService.update(form)}
      onSuccess={onSaved}
    >
      <FormField label="Full name" required className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" required maxLength={64} value={form.name} onChange={set("name")} />
      </FormField>
      <FormField label="Phone" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={32} value={form.phone} onChange={set("phone")} />
      </FormField>
      <FormField label="Address" className="col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={256} value={form.address} onChange={set("address")} />
      </FormField>

      {details.role === "student" && (
        <>
          <FormField label="Date of birth" className="col-md-6 col-12 mb-2" labelClass="w-100p">
            <input type="date" className="form-control" value={form.dob} onChange={set("dob")} />
          </FormField>
          <FormField label="Gender" className="col-md-6 col-12 mb-2" labelClass="w-100p">
            <SelectPicker className="form-select form-select-sm" value={form.gender} options={[{ value: "", label: "--" }, ...opts(GENDERS)]} liveSearch={false} onChange={set("gender")} />
          </FormField>
          <FormField label="Guardian name" className="col-md-5 col-12 mb-2" labelClass="w-100p">
            <input className="form-control" maxLength={64} value={form.guardian_name} onChange={set("guardian_name")} />
          </FormField>
          <FormField label="Relation" className="col-md-3 col-12 mb-2" labelClass="w-80p">
            <SelectPicker className="form-select form-select-sm" value={form.guardian_relation} options={[{ value: "", label: "--" }, ...opts(RELATIONS)]} liveSearch={false} onChange={set("guardian_relation")} />
          </FormField>
          <FormField label="Guardian phone" className="col-md-4 col-12 mb-2" labelClass="w-100p">
            <input className="form-control" maxLength={32} value={form.guardian_phone} onChange={set("guardian_phone")} />
          </FormField>
        </>
      )}

      {details.role === "instructor" && (
        <>
          <FormField label="Qualification" className="col-md-5 col-12 mb-2" labelClass="w-100p">
            <input className="form-control" maxLength={120} value={form.qualification} onChange={set("qualification")} />
          </FormField>
          <FormField label="Specialization" className="col-md-4 col-12 mb-2" labelClass="w-100p">
            <input className="form-control" maxLength={160} value={form.specialization} onChange={set("specialization")} />
          </FormField>
          <FormField label="Experience" className="col-md-3 col-12 mb-2" labelClass="w-80p">
            <input type="number" className="form-control" min={0} max={80} step="0.5" value={form.experience_years} onChange={set("experience_years")} />
          </FormField>
          <div className="col-12 mb-2">
            <label className="small mb-1">Bio</label>
            <textarea className="form-control form-control-sm" rows={3} maxLength={3000} value={form.bio} onChange={set("bio")} />
          </div>
        </>
      )}
    </FormModal>
  );
}

/* 0-4: length, upper+lower, digit, symbol */
const strength = (p) => {
  if (!p) return 0;
  let s = p.length >= MIN_PASSWORD_LENGTH ? 1 : 0;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s += 1;
  if (/\d/.test(p)) s += 1;
  if (/[^A-Za-z0-9]/.test(p)) s += 1;
  return Math.max(1, s);
};
const STRENGTH_TEXT = ["", "Weak", "Fair", "Good", "Strong"];

function PassInput({ value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="ui-pass-wrap">
      <input type={show ? "text" : "password"} className="form-control" placeholder={placeholder} autoComplete={autoComplete} value={value} onChange={onChange} />
      <button type="button" className="ui-pass-eye" title={show ? "Hide" : "Show"} onClick={() => setShow((s) => !s)}><i className={`fas ${show ? "fa-eye-slash" : "fa-eye"}`} /></button>
    </div>
  );
}

/* Change password inline: Current / New / Confirm; Save only when new >= 6 chars and matches */
function SecurityCard({ onSaved }) {
  const [form, setForm] = useState({ pwd: "", npwd: "", cpwd: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMsg(null); };
  const lengthOk = form.npwd.length >= MIN_PASSWORD_LENGTH;
  const match = form.npwd !== "" && form.npwd === form.cpwd;
  const canSubmit = form.pwd && lengthOk && match && !busy;
  const st = strength(form.npwd);

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true); setMsg(null);
    try {
      const r = await profileService.changePassword(form);
      setMsg({ ok: true, text: r.message || "Password changed." });
      setForm({ pwd: "", npwd: "", cpwd: "" });
      onSaved?.();
    } catch (err) { setMsg({ ok: false, text: err.message }); } finally { setBusy(false); }
  };

  return (
    <div className="card" id="security"><div className="card-body">
      <div className="ui-card-title"><i className="fas fa-shield-halved" />Security</div>
      <form onSubmit={submit} noValidate className="d-flex flex-column gap-2">
        <div>
          <div className="ui-filter-label mb-1">Current password</div>
          <PassInput value={form.pwd} onChange={set("pwd")} placeholder="Current password" autoComplete="current-password" />
        </div>
        <div>
          <div className="ui-filter-label mb-1">New password</div>
          <PassInput value={form.npwd} onChange={set("npwd")} placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} autoComplete="new-password" />
          {form.npwd && (
            <>
              <div className={`ui-strength s${st}`}><span /><span /><span /><span /></div>
              <div className="small text-muted mt-1">Strength: <b>{STRENGTH_TEXT[st]}</b></div>
            </>
          )}
        </div>
        <div>
          <div className="ui-filter-label mb-1">Confirm new password</div>
          <PassInput value={form.cpwd} onChange={set("cpwd")} placeholder="Type it again" autoComplete="new-password" />
        </div>
        <ul className="ui-check-list">
          <li className={lengthOk ? "ok" : ""}><i className={`fas ${lengthOk ? "fa-circle-check" : "fa-circle"}`} />At least {MIN_PASSWORD_LENGTH} characters</li>
          <li className={match ? "ok" : ""}><i className={`fas ${match ? "fa-circle-check" : "fa-circle"}`} />Both new passwords match</li>
        </ul>
        {msg && <div className={`alert py-2 mb-0 ${msg.ok ? "alert-success" : "alert-danger"}`}>{msg.text}</div>}
        <div>
          <button type="submit" className="btn btn-primary ui-add-btn" disabled={!canSubmit}>
            {busy ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-key" />}<span>Update password</span>
          </button>
        </div>
      </form>
    </div></div>
  );
}

function AppearanceCard() {
  const { theme, setTheme, density, setDensity } = useTheme();
  return (
    <div className="card"><div className="card-body">
      <div className="ui-card-title"><i className="fas fa-palette" />Appearance</div>
      <div className="ui-pref-row">
        <div><div className="ui-pref-label">Theme</div><div className="ui-pref-hint">Saved to your account</div></div>
        <div className="ui-seg">
          <button type="button" className={theme === "light" ? "on" : ""} onClick={() => setTheme("light")}><i className="fas fa-sun" />Light</button>
          <button type="button" className={theme === "dark" ? "on" : ""} onClick={() => setTheme("dark")}><i className="fas fa-moon" />Dark</button>
        </div>
      </div>
      <div className="ui-pref-row">
        <div><div className="ui-pref-label">Density</div><div className="ui-pref-hint">Row height and spacing</div></div>
        <div className="ui-seg">
          <button type="button" className={density === "compact" ? "on" : ""} onClick={() => setDensity("compact")}><i className="fas fa-compress" />Compact</button>
          <button type="button" className={density === "comfortable" ? "on" : ""} onClick={() => setDensity("comfortable")}><i className="fas fa-expand" />Comfortable</button>
        </div>
      </div>
      <div className="ui-pref-row d-block">
        <div className="ui-pref-label mb-2">Accent colour</div>
        <AccentSwatches />
      </div>
    </div></div>
  );
}

function ResetPasswordForm({ phone, onClose, onSaved }) {
  const p = String(phone || "");
  const precheck = !p || p.length >= 24 ? "Your phone number is not sufficient to reset password." : "";
  return (
    <FormModal show onClose={onClose} title="Reset Password" dialogClass="" formClass="p-1" loadError={precheck}
      submitLabel="Reset" submitIcon="fas fa-refresh" submitClass="btn-danger"
      onSubmit={() => profileService.resetPassword()} onSuccess={onSaved}>
      <div className="col-12 mb-4">Are you sure want to reset password? Your new password will be your phone number.</div>
    </FormModal>
  );
}
