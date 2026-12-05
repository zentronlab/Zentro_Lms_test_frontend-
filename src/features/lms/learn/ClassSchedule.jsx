/* =============================================================================
 * FILE    : src/features/lms/learn\ClassSchedule.jsx
 * PURPOSE : Learner live-class schedule: Upcoming (join button turns green
 *           10 minutes before start) and Past, filter by course (?course=).
 * ========================================================================== */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { liveClassService } from "../../../services/lmsService.js";
import { useAutoRefresh } from "../../../hooks/useAutoRefresh.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { Badge, EmptyCard, JoinButton, fmtDateTime, useCourseOptions, useLoad } from "../shared.jsx";

export default function ClassSchedule({ allowJoin = true }) {
  const [params, setParams] = useSearchParams();
  const courseId = params.get("course") || "";
  const courses = useCourseOptions(false, true);
  const [when, setWhen] = useState("upcoming");
  const [rows, loading, error, reload] = useLoad(() => liveClassService.list({ course_id: courseId, when, items_per_page: 100 }), [courseId, when]);
  useAutoRefresh(() => { if (when === "upcoming") reload(); }, 60);

  return (
    <>
      <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
        <div className="btn-group btn-group-sm">
          <button type="button" className={`btn ${when === "upcoming" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setWhen("upcoming")}>Upcoming</button>
          <button type="button" className={`btn ${when === "past" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setWhen("past")}>Past</button>
        </div>
        <div className="input-group input-group-sm" style={{ maxWidth: 420 }}>
          <div className="input-group-text">Course</div>
          <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={(v) => setParams(v ? { course: v } : {})} />
        </div>
      </div>
      {error ? <ErrorCard message={error} /> : loading ? <div className="p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div> : !rows.length ? (
        <EmptyCard icon="fas fa-video" text={when === "upcoming" ? "No upcoming classes." : "No past classes."} />
      ) : (
        <div className="row g-3">
          {rows.map((c) => (
            <div key={c.id} className="col-12 col-md-6 col-xl-4">
              <div className={`card h-100 ${c.is_live ? "border border-success" : ""}`}><div className="card-body">
                <div className="d-flex justify-content-between mb-1">
                  <span className="small text-muted">{c.course_code}</span>
                  {c.is_live ? <span className="badge-status ok"><i className="fas fa-circle fa-beat me-1" />Live now</span> : <Badge value={c.status} />}
                </div>
                <h6 className="fw-bold mb-1">{c.title}</h6>
                <div className="small text-muted mb-2">{c.course}</div>
                <div className="small mb-1"><i className="far fa-clock me-1" />{fmtDateTime(c.start_at)} ({c.duration_min} min)</div>
                {c.instructor && <div className="small mb-1"><i className="fas fa-chalkboard-user me-1" />{c.instructor}</div>}
                {c.platform && <div className="small mb-2"><i className="fas fa-display me-1" />{c.platform}</div>}
                {c.notes && <div className="small bg-light rounded p-2 mb-2" style={{ whiteSpace: "pre-wrap" }}>{c.notes}</div>}
                {allowJoin && <JoinButton cls={c} />}
              </div></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
