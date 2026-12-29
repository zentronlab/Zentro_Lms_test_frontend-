/* =============================================================================
 * FILE    : src/components/layout/Sidebar.jsx
 * PURPOSE : Grouped, collapsible left navigation sidebar with Lucide icons,
 *           clear active indicators, and role-aware user footer.
 * ========================================================================== */
import { Fragment, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, LogOut } from "lucide-react";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { initials } from "../../utils/format.js";
import { ROLE_LABEL } from "../../utils/permissions.js";
import NavIcon from "../common/NavIcon.jsx";

export default function Sidebar({ menu, current, offcanvasOpen, onNavigate, onLogout }) {
  const navigate = useNavigate();
  const { sidebar } = useTheme();
  const { user } = useAuth();
  const [openGroup, setOpenGroup] = useState(current?.mainId ?? null);
  const [hoverId, setHoverId] = useState(null);
  const timers = useRef({});
  const sbRef = useRef(null);

  useEffect(() => { setOpenGroup(current?.mainId ?? null); }, [current?.mainId]);

  const go = (path) => { onNavigate?.(); navigate(path); };
  const flyout = sidebar === "icons" && window.matchMedia("(min-width: 992px)").matches;

  const place = (li) => {
    const r = li.getBoundingClientRect(), sb = sbRef.current.getBoundingClientRect();
    const t = li.querySelector(":scope > .nav-link .menu-title");
    const c = li.querySelector(":scope > .collapse");
    let top = r.top;
    const th = t ? t.offsetHeight : 0, ch = c ? c.offsetHeight : 0;
    const maxTop = window.innerHeight - th - ch - 8;
    if (top > maxTop) top = Math.max(8, maxTop);
    if (t) Object.assign(t.style, { top: `${top}px`, left: `${sb.right + 4}px` });
    if (c) Object.assign(c.style, { top: `${top + th + 2}px`, left: `${sb.right + 4}px`, maxHeight: `${window.innerHeight - top - th - 12}px` });
  };
  const enter = (gid, e) => {
    if (!flyout) return;
    clearTimeout(timers.current[gid]);
    setHoverId(gid);
    const li = e.currentTarget;
    requestAnimationFrame(() => place(li));
  };
  const leave = (gid) => {
    if (!flyout) return;
    timers.current[gid] = setTimeout(() => setHoverId((h) => (h === gid ? null : h)), 180);
  };

  let lastSection = null;

  return (
    <nav className={`sidebar sidebar-offcanvas d-print-none ${offcanvasOpen ? "active" : ""}`} id="sidebar" ref={sbRef} aria-label="Main navigation">
      <ul className="nav" id="sidebar-nav" onScroll={() => setHoverId(null)}>
        {menu.map((g) => {
          const isCur = String(current?.mainId) === String(g.id);
          const hover = hoverId === g.id ? " hover-open" : "";
          const showSection = g.section && g.section !== lastSection;
          if (g.section) lastSection = g.section;

          const itemEl = g.items.length > 1 ? (() => {
            const open = String(openGroup) === String(g.id);
            return (
              <li className={`nav-item sidebar_sub_active_class_divs_main${isCur ? " active" : ""}${hover}`} data-sidebarmainid={g.id}
                onMouseEnter={(e) => enter(g.id, e)} onMouseLeave={() => leave(g.id)}>
                <button type="button" className="nav-link pointer w-100 text-start border-0 bg-transparent" aria-expanded={open}
                  onClick={() => setOpenGroup(open ? null : g.id)}>
                  <span className="menu-icon"><NavIcon name={g.lucide} /></span>
                  <span className="menu-title">{g.title}</span>
                  <ChevronRight size={14} className="ds-menu-chevron" aria-hidden="true" />
                </button>
                <div className={`collapse sidebar_sub_active_collapse_divs${open || hover ? " show" : ""}`} data-sidebarmainid={g.id}>
                  <ul className="nav flex-column sub-menu">
                    {g.items.map((it) => (
                      <li key={it.id} className="nav-item">
                        <button type="button" className={`nav-link sidebar_sub_active_class_divs pointer w-100 text-start border-0 bg-transparent${isCur && String(current?.subId) === String(it.id) ? " active" : ""}`}
                          data-sidebarmainid={g.id} data-sidebarsubid={it.id} onClick={() => go(it.path)}>{it.title}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })() : (
            <li className={`nav-item sidebar_sub_active_class_divs_main${isCur ? " active" : ""}${hover}`} data-sidebarmainid={g.id}
              onMouseEnter={(e) => enter(g.id, e)} onMouseLeave={() => leave(g.id)}>
              <button type="button" className="nav-link pointer w-100 text-start border-0 bg-transparent" onClick={() => go(g.items[0].path)}>
                <span className="menu-icon"><NavIcon name={g.lucide} /></span>
                <span className="menu-title">{g.title}</span>
              </button>
            </li>
          );

          return (
            <Fragment key={g.id}>
              {showSection && <li className="ds-sidebar-section" role="presentation">{g.section}</li>}
              {itemEl}
            </Fragment>
          );
        })}
      </ul>

      <div className="ds-sidebar-foot">
        {user && (
          <div className="ds-sidebar-user">
            <span className="app-avatar flex-shrink-0" style={{
              width: 30, height: 30, borderRadius: 999, display: "grid", placeItems: "center",
              background: "var(--app-primary-soft)", color: "var(--app-primary)", fontSize: "0.72rem", fontWeight: 700,
              border: "1px solid var(--app-primary-border)",
            }}>
              {initials(user?.name)}
            </span>
            <div className="min-w-0 sidebar-user-details">
              <div className="ds-sidebar-user-name">{user?.name}</div>
              <div className="ds-sidebar-user-role">{user?.group || ROLE_LABEL[user?.role] || user?.role}</div>
            </div>
          </div>
        )}
        <button type="button" className="ds-sidebar-logout" onClick={onLogout} title="Sign out">
          <LogOut size={16} strokeWidth={1.85} />
          <span className="sidebar-left-logout-text">Sign out</span>
        </button>
      </div>
    </nav>
  );
}
