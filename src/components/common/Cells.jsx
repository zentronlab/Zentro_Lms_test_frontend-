/* =============================================================================
 * FILE    : src/components/common/Cells.jsx
 * PURPOSE : Rich table cells + small UI atoms shared by every list page
 *           (styles in src/assets/css/ui.css, section "CELLS").
 *
 *   <TitleCell icon="fas fa-book" title="Web Basics" sub="WEB101" tone="auto" />
 *   <TitleCell avatar name="Ian Instructor" sub="ian@x.com" />
 *   <Avatar name="Ian Instructor" size={32} />
 *   <Count icon="fas fa-users" value={12} />
 *   <Actions> <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={..} /> </Actions>
 *   <RoleChip role="student" />
 *   <Progress value={72} />           (0-100, colour by value)
 * ========================================================================== */
import { useEffect, useState } from "react";
import { initials } from "../../utils/format.js";
import { ROLE_LABEL } from "../../utils/permissions.js";
import { resolveMediaUrl } from "../../features/lms/shared.jsx";

export const TONES = ["blue", "violet", "teal", "orange", "pink", "green", "indigo", "amber"];
/* stable colour per text, so "WEB101" is always the same colour */
export const toneOf = (text) => {
  const s = String(text || "");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

export function Avatar({ name, size = 34, tone, className = "" }) {
  return (
    <span className={`ui-avatar tone-${tone || toneOf(name)} ${className}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }} aria-hidden="true">
      {initials(name || "?")}
    </span>
  );
}

export function TitleCell({ icon, avatar = false, thumb = "", name, title, sub, tone, extra = null }) {
  const t = tone || toneOf(name || title);
  const [imgErr, setImgErr] = useState(false);
  useEffect(() => { setImgErr(false); }, [thumb]);
  const thumbSrc = !imgErr ? resolveMediaUrl(thumb) : "";
  return (
    <div className="ui-title-cell">
      {thumbSrc ? (
        <img src={thumbSrc} alt={name || ""} className="ui-thumb-tile" onError={() => setImgErr(true)} />
      ) : avatar ? <Avatar name={name || title} tone={t} /> : icon ? <span className={`ui-icon-tile tone-${t}`}><i className={icon} /></span> : null}
      <div className="min-w-0">
        <div className="ui-title-cell-main">{title ?? name}</div>
        {sub && <div className="ui-title-cell-sub">{sub}</div>}
        {extra}
      </div>
    </div>
  );
}

export const Count = ({ icon, value, muted = false, title }) => (
  <span className={`ui-count${muted || !Number(value) ? " is-zero" : ""}`} title={title}>
    {icon && <i className={icon} />}{value ?? 0}
  </span>
);

export const Actions = ({ children }) => <div className="ui-actions">{children}</div>;

export const ActBtn = ({ icon, title, tone = "primary", onClick, disabled }) => (
  <button type="button" className={`ui-act ui-act-${tone}`} title={title} aria-label={title} onClick={onClick} disabled={disabled}>
    <i className={icon} />
  </button>
);

export const ROLE_ICON = { admin: "fas fa-user-shield", tenant: "fas fa-building-user", instructor: "fas fa-chalkboard-user", student: "fas fa-user-graduate", parent: "fas fa-people-roof" };
export const RoleChip = ({ role, label }) => (
  <span className={`ui-role ui-role-${role}`}><i className={ROLE_ICON[role] || "fas fa-user"} />{label || ROLE_LABEL[role] || role}</span>
);

export const pctTone = (v) => (v === null || v === undefined ? "none" : v >= 75 ? "good" : v >= 50 ? "mid" : "low");
export function Progress({ value, label }) {
  const v = value === null || value === undefined ? null : Math.max(0, Math.min(100, Number(value)));
  return (
    <div className={`ui-progress ui-progress-${pctTone(v)}`}>
      <div className="ui-progress-track"><div className="ui-progress-bar" style={{ width: `${v ?? 0}%` }} /></div>
      <span className="ui-progress-text">{label ?? (v === null ? "--" : `${Number(v).toFixed(v % 1 ? 1 : 0)}%`)}</span>
    </div>
  );
}

/* stat strip above a list: <Stats items={[{ icon, label, value, tone, onClick, active }]} /> */
export function Stats({ items }) {
  return (
    <div className="ui-stats">
      {items.filter(Boolean).map((s) => {
        const Tag = s.onClick ? "button" : "div";
        return (
          <Tag key={s.label} type={s.onClick ? "button" : undefined} className={`ui-stat${s.active ? " active" : ""}`} onClick={s.onClick}>
            <span className={`ui-icon-tile tone-${s.tone || toneOf(s.label)}`}><i className={s.icon} /></span>
            <div className="min-w-0"><div className="ui-stat-value">{s.value}</div><div className="ui-stat-label">{s.label}</div></div>
          </Tag>
        );
      })}
    </div>
  );
}

/* "2026-12-04" -> two-line date chip: 04 / Dec */
export function DateChip({ value, time }) {
  if (!value) return null;
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return <span>{value}</span>;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return (
    <div className="ui-date-cell">
      <span className="ui-date-chip"><b>{m[3]}</b><small>{d.toLocaleDateString(undefined, { month: "short" })}</small></span>
      <div className="min-w-0">
        <div className="ui-title-cell-main">{d.toLocaleDateString(undefined, { weekday: "short" })}{m[4] ? `, ${m[4]}:${m[5]}` : ""}</div>
        <div className="ui-title-cell-sub">{time ?? m[1]}</div>
      </div>
    </div>
  );
}
