/* =============================================================================
 * FILE    : src/features/lms/learn/ClassSchedule.jsx
 * PURPOSE : Responsive learner live-class experience for students and parents.
 *           Keeps the existing role-filtered API and secure JoinButton flow.
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { liveClassService } from "../../../services/lmsService.js";
import { useAutoRefresh } from "../../../hooks/useAutoRefresh.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { Badge, EmptyCard, JoinButton, fmtDateTime, useCourseOptions, useLoad } from "../shared.jsx";

const dateKey = (value) => {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] || "";
};
const localDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const weekDays = () => Array.from({ length: 5 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + index);
  return {
    key: localDateKey(date),
    day: date.toLocaleDateString(undefined, { weekday: "short" }),
    date: date.toLocaleDateString(undefined, { day: "2-digit" }),
    month: date.toLocaleDateString(undefined, { month: "short" }),
  };
});
const timeText = (value) => {
  if (!value) return "";
  const match = String(value).match(/[ T](\d{2}):(\d{2})/);
  if (!match) return fmtDateTime(value);
  const date = new Date(`2000-01-01T${match[1]}:${match[2]}:00`);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
};

function ClassMeta({ icon, children }) {
  return <span className="lms-live-meta"><i className={icon} aria-hidden="true" />{children}</span>;
}

function ClassCard({ cls, allowJoin }) {
  return (
    <article className="lms-live-upcoming-card">
      <div className="lms-live-course-mark" aria-hidden="true">
        <i className="fas fa-laptop-code" />
      </div>
      <div className="lms-live-upcoming-info">
        <div className="lms-live-upcoming-title">{cls.title}</div>
        <div className="lms-live-upcoming-course">{cls.course || cls.course_code || "Live session"}</div>
        <ClassMeta icon="far fa-clock">{timeText(cls.start_at)} · {cls.duration_min || 60} min</ClassMeta>
        {cls.instructor && <ClassMeta icon="fas fa-user">{cls.instructor}</ClassMeta>}
        {(cls.batch_names || cls.batch_name) && <ClassMeta icon="fas fa-users">{cls.batch_names || cls.batch_name}</ClassMeta>}
        {allowJoin && <div className="lms-live-card-action"><JoinButton cls={cls} size="sm" /></div>}
      </div>
      <div className="lms-live-card-status">
        {cls.is_live
          ? <span className="lms-live-status-now"><span />Live now</span>
          : <Badge value={cls.status} />}
      </div>
    </article>
  );
}

export default function ClassSchedule({ allowJoin = true }) {
  const [params, setParams] = useSearchParams();
  const courseId = params.get("course") || "";
  const courses = useCourseOptions(false, true);
  const [when, setWhen] = useState("upcoming");
  const [selectedDate, setSelectedDate] = useState(localDateKey(new Date()));
  const [showAll, setShowAll] = useState(false);
  const days = useMemo(() => weekDays(), []);
  const [rows, loading, error, reload] = useLoad(
    () => liveClassService.list({ course_id: courseId, when, items_per_page: 100 }),
    [courseId, when],
  );
  useAutoRefresh(() => { if (when === "upcoming") reload(); }, 60);

  // On first load, land on the nearest day that actually has a class.
  useEffect(() => {
    if (when !== "upcoming" || !rows.length) return;
    const hasSelectedDay = rows.some((row) => dateKey(row.start_at) === selectedDate);
    if (!hasSelectedDay) {
      const firstClassDay = [...rows].map((row) => dateKey(row.start_at)).filter(Boolean).sort()[0];
      if (firstClassDay) setSelectedDate(firstClassDay);
    }
  }, [rows, when]);

  const liveRows = useMemo(() => rows.filter((row) => row.is_live), [rows]);
  const visibleRows = useMemo(() => {
    const sorted = [...rows].sort((a, b) => String(a.start_at || "").localeCompare(String(b.start_at || "")));
    return showAll ? sorted : sorted.filter((row) => dateKey(row.start_at) === selectedDate);
  }, [rows, selectedDate, showAll]);
  const upcomingRows = visibleRows.filter((row) => !row.is_live);
  const selectedDay = days.find((day) => day.key === selectedDate);

  return (
    <section className="lms-live-page" aria-label="Live class schedule">
      <div className="lms-live-welcome">
        <div>
          <span className="lms-live-eyebrow">YOUR LEARNING SCHEDULE</span>
          <h2>{when === "upcoming" ? "Stay on track" : "Class history"} <span aria-hidden="true">✨</span></h2>
          <p>{when === "upcoming" ? "Your classes, all in one place." : "Review your previous live sessions."}</p>
        </div>
        <div className="lms-live-welcome-art" aria-hidden="true"><i className="fas fa-graduation-cap" /></div>
      </div>

      <div className="lms-live-toolbar">
        <div className="lms-live-tabs" role="group" aria-label="Class period">
          <button type="button" className={when === "upcoming" ? "active" : ""} onClick={() => { setWhen("upcoming"); setShowAll(false); }}>Upcoming</button>
          <button type="button" className={when === "past" ? "active" : ""} onClick={() => { setWhen("past"); setShowAll(true); }}>Past classes</button>
        </div>
        <label className="lms-live-course-filter">
          <span>Course</span>
          <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={(value) => setParams(value ? { course: value } : {})} />
        </label>
        {when === "upcoming" && (
          <label className="lms-live-course-filter">
            <span>Choose date</span>
            <input
              type="date"
              className="form-control form-control-sm"
              value={selectedDate}
              onChange={(event) => { setSelectedDate(event.target.value); setShowAll(false); }}
              aria-label="Choose a class date"
            />
          </label>
        )}
      </div>

      {when === "upcoming" && (
        <div className="lms-live-day-strip" aria-label="Choose a class date">
          {days.map((day) => (
            <button type="button" key={day.key} className={selectedDate === day.key && !showAll ? "selected" : ""}
              onClick={() => { setSelectedDate(day.key); setShowAll(false); }}>
              <span>{day.day}</span><strong>{day.date}</strong><small>{day.month}</small>
            </button>
          ))}
          <button type="button" className={showAll ? "selected lms-live-all-days" : "lms-live-all-days"} onClick={() => setShowAll(true)}>
            <span>View</span><strong>All</strong><small>dates</small>
          </button>
        </div>
      )}

      {error ? <ErrorCard message={error} /> : loading ? (
        <div className="lms-live-loading"><i className="fas fa-circle-notch fa-spin" /> Loading your classes...</div>
      ) : (
        <>
          {when === "upcoming" && allowJoin && liveRows.length > 0 && (
            <section className="lms-live-section">
              <div className="lms-live-section-heading">
                <div><span className="lms-live-heading-icon"><i className="fas fa-tower-broadcast" /></span><h3>Happening now</h3></div>
                <span className="lms-live-now-pill"><span />Live now</span>
              </div>
              {liveRows.map((cls) => (
                <article className="lms-live-feature-card" key={cls.id}>
                  <div className="lms-live-feature-top">
                    <div className="lms-live-feature-copy">
                      <span className="lms-live-live-label"><span /> LIVE</span>
                      <h2>{cls.title}</h2>
                      <p>{cls.course || cls.course_code || "Live class"}</p>
                      {cls.instructor && <ClassMeta icon="fas fa-user">{cls.instructor}</ClassMeta>}
                      <ClassMeta icon="far fa-clock">{timeText(cls.start_at)} · {cls.duration_min || 60} min</ClassMeta>
                      {(cls.batch_names || cls.batch_name) && <ClassMeta icon="fas fa-users">{cls.batch_names || cls.batch_name}</ClassMeta>}
                    </div>
                    <div className="lms-live-feature-art" aria-hidden="true"><i className="fas fa-display" /><span>LIVE</span></div>
                  </div>
                  {allowJoin && <div className="lms-live-join"><JoinButton cls={cls} size="lg" /></div>}
                </article>
              ))}
            </section>
          )}

          <section className="lms-live-section">
            <div className="lms-live-section-heading">
              <div><span className="lms-live-heading-icon calendar"><i className="far fa-calendar-days" /></span><h3>{when === "past" ? "Previous classes" : "Upcoming classes"}</h3></div>
              {when === "upcoming" && <button type="button" className="lms-live-see-all" onClick={() => setShowAll((value) => !value)}>{showAll ? "Selected day" : "See all"} <i className="fas fa-arrow-right" /></button>}
            </div>
            {upcomingRows.length === 0 ? (
              <EmptyCard icon={when === "upcoming" ? "far fa-calendar-check" : "fas fa-clock-rotate-left"}
                text={when === "upcoming" ? (showAll ? "No upcoming classes scheduled." : `No classes scheduled for ${selectedDay?.day || selectedDate || "this day"}.`) : "No past classes found."} />
            ) : (
              <div className="lms-live-upcoming-list">
                {upcomingRows.map((cls) => <ClassCard key={cls.id} cls={cls} allowJoin={allowJoin} />)}
              </div>
            )}
          </section>
        </>
      )}
      <div className="lms-live-refresh-note"><i className="fas fa-rotate" /> Live schedule refreshes automatically.</div>
    </section>
  );
}
