/* =============================================================================
 * FILE    : src/features/lms/shared.jsx
 * PURPOSE : Small pieces every LMS view uses: option loaders, date helpers,
 *           status lists, badges, the page header and empty-state card.
 * ========================================================================== */
import { useEffect, useState } from "react";
import { appConfig } from "../../config/appConfig.js";
import { courseService, liveClassService } from "../../services/lmsService.js";
import StatusBadge from "../../components/common/StatusBadge.jsx";

const API_ORIGIN = appConfig.API_BASE_URL.replace(/\/api\/?$/i, "");
export const resolveMediaUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return url.startsWith("/api/") ? `${API_ORIGIN}${url}` : url;
};

export const STATUS_FILTER = [{ value: "", label: "-- ALL --" }, { value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
export const STATUS_LIST = [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
export const opts = (list) => list.map((v) => ({ value: v, label: v }));

/* load once: const [rows, loading] = useLoad(() => courseService.options(), []) */
export function useLoad(fn, deps = [], initial = []) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    fn().then((r) => { if (alive) { setData(r.data ?? initial); setError(""); } })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [data, loading, error, () => setTick((t) => t + 1)];
}

/* course dropdown options ({ value, label }) - manage=true: only courses the user may manage,
   manage="teach": also courses where an instructor teaches a batch (classes, exams, attendance) */
export function useCourseOptions(manage = false, withAll = false) {
  const [rows] = useLoad(() => courseService.options(manage), [manage]);
  const list = rows.map((c) => ({ value: c.id, label: `${c.code} - ${c.title}` }));
  return withAll ? [{ value: "", label: "-- All courses --" }, ...list] : list;
}

/* "2026-12-04 10:30:00" -> "2026-12-04T10:30" (datetime-local) and back */
export const toLocalInput = (v) => (v ? String(v).slice(0, 16).replace(" ", "T") : "");
export const nowLocalInput = (addMinutes = 0) => {
  const d = new Date(Date.now() + addMinutes * 60000);
  d.setSeconds(0, 0);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

/* "2026-12-04 10:30:00" -> "Fri, 04 Dec 2026, 10:30" */
export const fmtDateTime = (v, withTime = true) => {
  if (!v) return "";
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return String(v);
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
  const date = d.toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
  return withTime && m[4] ? `${date}, ${m[4]}:${m[5]}` : date;
};

export const pctText = (v) => (v === null || v === undefined ? "--" : `${Number(v).toFixed(Number(v) % 1 ? 1 : 0)}%`);

const KIND = {
  Scheduled: "info", Completed: "ok", Cancelled: "alarm",
  Draft: "warn", Published: "ok", Closed: "info",
  Present: "ok", Late: "warn", Absent: "alarm", Excused: "info",
  Graded: "ok", Submitted: "info", "In Progress": "warn",
  Online: "info", Offline: "warn",
};
export const Badge = ({ value, children }) => <StatusBadge kind={KIND[value] || (value === "Active" ? "ok" : "warn")}>{children ?? value}</StatusBadge>;

/* icon per page, picked from the title when no icon is given */
const PAGE_ICONS = [
  [/course/i, "fas fa-book-open"], [/lesson/i, "fas fa-layer-group"], [/live|class schedule/i, "fas fa-video"],
  [/attendance/i, "fas fa-clipboard-user"], [/exam|result/i, "fas fa-file-pen"], [/user/i, "fas fa-users"],
  [/permission/i, "fas fa-shield-halved"], [/profile/i, "fas fa-id-badge"], [/batch/i, "fas fa-layer-group"],
  [/integration/i, "fas fa-plug"], [/student/i, "fas fa-user-graduate"], [/instructor/i, "fas fa-chalkboard-user"],
];
export function PageHead({ title, subtitle, actions = null, icon }) {
  const ic = icon || PAGE_ICONS.find(([re]) => re.test(String(title)))?.[1] || "fas fa-graduation-cap";
  return (
    <div className="app-page-head ui-page-head">
      <div className="ui-page-head-main">
        <span className="ui-page-icon"><i className={ic} /></span>
        <div className="min-w-0">
          <h4>{title}</h4>
          {subtitle && <div className="ui-page-sub">{subtitle}</div>}
        </div>
      </div>
      {actions && <div className="d-flex align-items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function EmptyCard({ icon = "fas fa-circle-info", text }) {
  return (
    <div className="card"><div className="card-body text-center text-muted py-5">
      <i className={`${icon} fa-2x mb-3 d-block opacity-50`} />{text}
    </div></div>
  );
}

/* YouTube / Vimeo links -> embeddable URL (others: null, shown as a link) */
export const embedUrl = (url) => {
  if (!url) return null;
  let m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = url.match(/vimeo\.com\/(\d+)/);
  if (m) return `https://player.vimeo.com/video/${m[1]}`;
  return null;
};

const PROVIDER_NAME = { zoom: "Zoom", dyte: "Cloudflare RealtimeKit", gmeet: "Google Meet" };

/* manual links open directly; Zoom / Cloudflare RealtimeKit / Meet classes ask the API for a
   personal link first (host link for staff, own RealtimeKit token per person) */
export const JoinButton = ({ cls, size = "sm" }) => {
  const [busy, setBusy] = useState(false);
  if (cls.status !== "Scheduled") return null;
  const viaApi = cls.provider && cls.provider !== "manual";
  if (!viaApi && !cls.meeting_url) return null;
  if (viaApi) {
    const open = async () => {
      const w = window.open("", "_blank");           // opened now, so pop-up blockers allow it
      setBusy(true);
      try {
        const r = await liveClassService.join(cls.id);
        if (w) { w.opener = null; w.location.href = r.data.url; } else window.location.href = r.data.url;
      } catch (e) {
        w?.close();
        window.alert(e.message);
      } finally { setBusy(false); }
    };
    return (
      <button type="button" className={`btn btn-${size} ${cls.is_live ? "btn-success" : "btn-outline-primary"}`} onClick={open} disabled={busy}
        title={`Join on ${PROVIDER_NAME[cls.provider] || "the meeting"}`}>
        <i className={`${busy ? "fas fa-circle-notch fa-spin" : "fas fa-video"} me-1`} />{cls.is_live ? "Join now" : `Open ${PROVIDER_NAME[cls.provider] || "meeting"}`}
      </button>
    );
  }
  return (
    <a className={`btn btn-${size} ${cls.is_live ? "btn-success" : "btn-outline-primary"}`} href={cls.meeting_url} target="_blank" rel="noopener noreferrer">
      <i className="fas fa-video me-1" />{cls.is_live ? "Join now" : "Meeting link"}
    </a>
  );
};
