/* =============================================================================
 * FILE    : src/features/lms/learn/AttendanceRecords.jsx
 * PURPOSE : Learner attendance (read-only): one card per course (per child for
 *           parents) with the % and counts, then the class-by-class records.
 *   <AttendanceRecords showStudent />   parents see the child's name everywhere
 * ========================================================================== */
import { useState } from "react";
import { attendanceService } from "../../../services/lmsService.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { Badge, EmptyCard, pctText, useCourseOptions, useLoad } from "../shared.jsx";
import { TitleCell, DateChip, Progress } from "../../../components/common/Cells.jsx";
import { TableSkeleton } from "../../../components/forms/SearchPanel.jsx";

const pctCls = (p) => (p === null ? "" : p >= 75 ? "kpi-success" : p >= 50 ? "kpi-warning" : "kpi-danger");

export default function AttendanceRecords({ showStudent = false }) {
  const courses = useCourseOptions(false, true);
  const [courseId, setCourseId] = useState("");
  const [summary, sLoading, sError] = useLoad(() => attendanceService.summary({ course_id: courseId }), [courseId]);
  const [records, rLoading, rError] = useLoad(() => attendanceService.list({ course_id: courseId, items_per_page: 500 }), [courseId]);

  if (sError || rError) return <ErrorCard message={sError || rError} />;
  return (
    <>
      <div className="ui-filter mb-3" style={{ maxWidth: 420 }}>
        <label className="ui-filter-label">Course</label>
        <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={setCourseId} />
      </div>
      {sLoading ? <div className="card"><TableSkeleton rows={3} /></div> : !summary.length ? (
        <EmptyCard icon="fas fa-clipboard-user" text="No attendance yet." />
      ) : (
        <div className="row g-3 mb-3">
          {summary.map((s) => (
            <div key={`${s.student_id}_${s.course_id}`} className="col-12 col-md-6 col-xl-4">
              <div className={`kpi-tile ${pctCls(s.pct)}`}>
                <div className="kpi-icon"><i className="fas fa-clipboard-user" /></div>
                <div className="min-w-0 flex-grow-1">
                  <div className="kpi-label">{showStudent ? `${s.student} · ` : ""}{s.course_code}</div>
                  <div className="kpi-value">{pctText(s.pct)}</div>
                  <Progress value={s.pct} label="" />
                  <div className="kpi-sub">{s.present + s.late} of {s.held} classes · {s.absent} absent{s.late ? ` · ${s.late} late` : ""}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {!rLoading && records.length > 0 && (
        <DataTable title="Class-by-class" rows={records} download columnsKey={showStudent ? "parent_attendance" : "student_attendance"}
          columns={[
            { key: "start_at", label: "Date", tdClass: "text-nowrap", text: (r) => r.start_at, render: (r) => <DateChip value={r.start_at} /> },
            ...(showStudent ? [{ key: "student", label: "Child", text: (r) => r.student, render: (r) => <TitleCell avatar name={r.student} /> }] : []),
            { key: "live_class", label: "Class", text: (r) => `${r.live_class} ${r.course_code}`, render: (r) => <TitleCell icon="fas fa-video" name={r.course_code} title={r.live_class} sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
            { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
            { key: "remarks", label: "Remarks", render: (r) => r.remarks || <span className="text-muted">--</span> },
          ]} />
      )}
    </>
  );
}
