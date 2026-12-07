/* =============================================================================
 * FILE    : src/features/lms/manage/AttendanceManager.jsx
 * PURPOSE : Staff attendance: two tabs
 *   Mark     : pick a live class (or arrive with ?class=<id>), set Present /
 *              Late / Absent / Excused per enrolled student, "all present", save
 *   Summary  : attendance % per student and course
 * PERMS   : 131 View (summary), 132 Mark
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { attendanceService, liveClassService } from "../../../services/lmsService.js";
import { PERM, canViewProfile } from "../../../utils/permissions.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { Badge, EmptyCard, fmtDateTime, pctText, useCourseOptions, useLoad } from "../shared.jsx";
import { TitleCell, Progress, Count } from "../../../components/common/Cells.jsx";
import { TableSkeleton } from "../../../components/forms/SearchPanel.jsx";

const STATUSES = ["Present", "Late", "Absent", "Excused"];
const ATT_ICON = { Present: "fas fa-check", Late: "fas fa-clock", Absent: "fas fa-xmark", Excused: "fas fa-envelope-open-text" };

export default function AttendanceManager() {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const canMark = can(PERM.ATTENDANCE.mark);
  const [tab, setTab] = useState(canMark ? "mark" : "summary");
  return (
    <div className="card"><div className="card-body">
      <div className="ui-seg mb-3">
        {canMark && <button type="button" className={tab === "mark" ? "on" : ""} onClick={() => setTab("mark")}><i className="fas fa-clipboard-check" />Mark attendance</button>}
        {can(PERM.ATTENDANCE.view) && <button type="button" className={tab === "summary" ? "on" : ""} onClick={() => setTab("summary")}><i className="fas fa-chart-simple" />Summary</button>}
      </div>
      {tab === "mark" ? <MarkTab classId={params.get("class") || ""} onPick={(id) => setParams(id ? { class: id } : {})} /> : <SummaryTab />}
    </div></div>
  );
}

function MarkTab({ classId, onPick }) {
  // classes of the last 30 days + next 7 days that the user may manage
  const range = useMemo(() => {
    const d = (n) => { const x = new Date(Date.now() + n * 86400000); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
    return { from: d(-30), to: d(7) };
  }, []);
  const [classes] = useLoad(() => liveClassService.list({ ...range, items_per_page: 500 }), []);
  const classOptions = classes.filter((c) => c.status !== "Cancelled")
    .sort((a, b) => (a.start_at < b.start_at ? 1 : -1))
    .map((c) => ({ value: String(c.id), label: `${fmtDateTime(c.start_at)} | ${c.course_code} | ${c.title}${c.marked ? "  ✓" : ""}` }));

  return (
    <>
      <div className="row mb-3">
        <div className="col-12 col-lg-8">
          <div className="ui-filter">
            <label className="ui-filter-label">Live class</label>
            <SelectPicker className="form-select form-select-sm" title="-- Pick a class (last 30 days / next 7 days) --" value={classId} options={classOptions} onChange={onPick} />
          </div>
        </div>
      </div>
      {classId ? <Roster key={classId} classId={classId} /> : <EmptyCard icon="fas fa-clipboard-user" text="Pick a live class to mark attendance. Classes marked already show a ✓." />}
    </>
  );
}

function Roster({ classId }) {
  const { user } = useAuth();
  const [data, loading, error] = useLoad(() => attendanceService.roster(classId), [classId], null);
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setMarks(Object.fromEntries(data.students.map((s) => [s.student_id, { status: s.status || "", remarks: s.remarks || "" }])));
  }, [data]);

  if (error) return <ErrorCard message={error} />;
  if (loading || !data) return <TableSkeleton />;

  const setOne = (sid, patch) => setMarks((m) => ({ ...m, [sid]: { ...m[sid], ...patch } }));
  const setAll = (status) => setMarks((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v, status }])));
  const counts = STATUSES.map((s) => [s, Object.values(marks).filter((m) => m.status === s).length]);
  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const r = await attendanceService.saveRoster(classId, Object.entries(marks).map(([student_id, v]) => ({ student_id, ...v })));
      setMsg({ ok: true, text: r.message });
    } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setSaving(false); }
  };

  const c = data.class;
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <TitleCell icon="fas fa-video" name={c.course_code} title={<>{c.title} <Badge value={c.status} /></>}
          sub={<><span className="ui-code me-1">{c.course_code}</span>{c.course} · {fmtDateTime(c.start_at)} · {c.duration_min} min</>} />
        <div className="d-flex flex-wrap gap-2 align-items-center small">
          {counts.map(([s, n]) => <Badge key={s} value={s}>{s} {n}</Badge>)}
          <button type="button" className="ui-tool-btn" onClick={() => setAll("Present")}><i className="fas fa-check-double" /> All present</button>
        </div>
      </div>
      {!data.students.length ? <EmptyCard icon="fas fa-users-slash" text="No students are enrolled in this course yet." /> : (
        <div className="table-responsive">
          <table className="table ui-table ui-boxed table-hover align-middle mb-2">
            <thead><tr className="ui-thead"><td className="text-center w-60p">#</td><td>Student</td><td className="text-center">Attendance</td><td>Remarks</td></tr></thead>
            <tbody>
              {data.students.map((s, i) => {
                const m = marks[s.student_id] || { status: "", remarks: "" };
                return (
                  <tr key={s.student_id}>
                    <td className="text-center" data-label="#"><span className="ui-slno">{i + 1}</span></td>
                    <td data-label="Student"><TitleCell avatar name={s.name} title={canViewProfile(user, "student", s.student_id) ? <Link to={`/profile/${s.student_id}`} className="text-decoration-none">{s.name}</Link> : s.name} sub={s.email} /></td>
                    <td className="text-center text-nowrap" data-label="Attendance">
                      <div className="ui-att" role="group">
                        {STATUSES.map((st) => (
                          <button key={st} type="button" className={`ui-att-${st.toLowerCase()}${m.status === st ? " on" : ""}`} title={st}
                            onClick={() => setOne(s.student_id, { status: m.status === st ? "" : st })}><i className={ATT_ICON[st]} /><span>{st}</span></button>
                        ))}
                      </div>
                    </td>
                    <td data-label="Remarks"><input className="form-control form-control-sm" maxLength={256} value={m.remarks} onChange={(e) => setOne(s.student_id, { remarks: e.target.value })} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {msg && <div className={`alert py-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>{msg.text}</div>}
      {data.students.length > 0 && (
        <button type="button" className="btn btn-success ui-add-btn" disabled={saving} onClick={save}>
          {saving ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-check" />} Save attendance
        </button>
      )}
    </>
  );
}

function SummaryTab() {
  const { user } = useAuth();
  const courses = useCourseOptions(false, true);
  const [courseId, setCourseId] = useState("");
  const [rows, loading, error] = useLoad(() => attendanceService.summary({ course_id: courseId }), [courseId]);
  return (
    <>
      <div className="row mb-3"><div className="col-12 col-md-6">
        <div className="ui-filter"><label className="ui-filter-label">Course</label>
          <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={setCourseId} /></div>
      </div></div>
      {error ? <ErrorCard message={error} /> : loading ? <TableSkeleton /> : (
        <DataTable title="Attendance summary" rows={rows} wrap={false} download rowKey={(r) => `${r.student_id}_${r.course_id}`} columnsKey="attendance_summary"
          columns={[
            { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
            { key: "student", label: "Student", text: (r) => `${r.student} ${r.course_code}`, render: (r) => <TitleCell avatar name={r.student} title={canViewProfile(user, "student", r.student_id) ? <Link to={`/profile/${r.student_id}`} className="text-decoration-none">{r.student}</Link> : r.student} sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
            { key: "held", label: "Held", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.held), render: (r) => <Count icon="fas fa-video" value={r.held} /> },
            { key: "present", label: "Present", thClass: "text-center", tdClass: "text-center text-success fw-semibold" },
            { key: "late", label: "Late", thClass: "text-center", tdClass: "text-center text-warning fw-semibold" },
            { key: "absent", label: "Absent", thClass: "text-center", tdClass: "text-center text-danger fw-semibold" },
            { key: "excused", label: "Excused", thClass: "text-center", tdClass: "text-center" },
            { key: "unmarked", label: "Not marked", thClass: "text-center", tdClass: "text-center text-muted" },
            { key: "pct", label: "Attendance", thClass: "text-center", tdClass: "text-center", text: (r) => pctText(r.pct), sortValue: (r) => String(r.pct ?? -1).padStart(6, "0"), render: (r) => <Progress value={r.pct} /> },
          ]} />
      )}
    </>
  );
}
