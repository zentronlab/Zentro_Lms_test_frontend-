/* =============================================================================
 * FILE    : src/utils/notifications.js
 * PURPOSE : Shared helpers for the bell dropdown and NotificationsPage:
 *           module icons/labels, relative timestamps, and target route resolver.
 * ========================================================================== */
import { findByPath, menuFor } from "../routes/menuConfig.js";

export const NOTIF_MODULE = {
  courses:           { label: "Courses",           icon: "fas fa-book-open",       tone: "blue" },
  lessons:           { label: "Lessons",           icon: "fas fa-layer-group",     tone: "indigo" },
  live_classes:      { label: "Live Classes",      icon: "fas fa-video",           tone: "teal" },
  exams:             { label: "Exams",             icon: "fas fa-file-pen",        tone: "orange" },
  batches:           { label: "Batches",           icon: "fas fa-people-roof",     tone: "violet" },
  attendance:        { label: "Attendance",        icon: "fas fa-clipboard-user",  tone: "green" },
  students:          { label: "Students",          icon: "fas fa-user-graduate",   tone: "teal" },
  instructors:       { label: "Instructors",       icon: "fas fa-chalkboard-user", tone: "blue" },
  users:             { label: "Users",             icon: "fas fa-users",           tone: "indigo" },
  permission_groups: { label: "Permission Groups", icon: "fas fa-shield-halved",   tone: "amber" },
  profile:           { label: "Security",          icon: "fas fa-key",             tone: "pink" },
};

export const metaOf = (mod) => NOTIF_MODULE[mod] || { label: "Platform", icon: "fas fa-bell", tone: "blue" };

export const timeAgo = (iso) => {
  if (!iso) return "";
  const ts = new Date(String(iso).replace(" ", "T")).getTime();
  if (!Number.isFinite(ts)) return String(iso);
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return "Just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return String(iso).slice(0, 10);
};

/* resolve "courses" -> "/admin/courses" when the user's role + permissions allow it */
export const resolveNotifPath = (link, user, can) => {
  if (!link) return null;
  if (link === "profile") return "/profile";
  const candidate = `/${user?.role || ""}/${String(link).replace(/^\/+/, "")}`;
  const entry = findByPath(candidate, menuFor(user?.role));
  return entry && can(entry.item.permid) ? candidate : null;
};
