/* =============================================================================
 * FILE    : src/components/layout/Sidebar.jsx
 * PURPOSE : Left menu (liri_skydash_create_menu_sidebar + hover fly-out of
 *           liri_layout_init). Only items the user may see are passed in.
 *   - group with 1 page = single link; 2+ pages = collapsible sub-menu
 *   - the current page's group is open + active
 *   - icons-only menu (desktop): the group title + sub-menu open as a fly-out on hover,
 *     placed with position:fixed next to the icon (style.css), closed after 180 ms
 * ========================================================================== */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext.jsx";

export default function Sidebar({ menu, current, offcanvasOpen, onNavigate, onLogout }) {
  const navigate = useNavigate();
  const { sidebar } = useTheme();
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
    if (t) Object.assign(t.style, { top: `${top}px`, left: `${sb.right}px` });
    if (c) Object.assign(c.style, { top: `${top + th}px`, left: `${sb.right}px`, maxHeight: `${window.innerHeight - top - th - 8}px` });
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

  return (
    <nav className={`sidebar sidebar-offcanvas d-print-none ${offcanvasOpen ? "active" : ""}`} id="sidebar" ref={sbRef}>
      <ul className="nav" id="sidebar-nav" onScroll={() => setHoverId(null)}>
        {menu.map((g) => {
          const isCur = String(current?.mainId) === String(g.id);
          const hover = hoverId === g.id ? " hover-open" : "";
          if (g.items.length > 1) {
            const open = String(openGroup) === String(g.id);
            return (
              <li key={g.id} className={`nav-item sidebar_sub_active_class_divs_main${isCur ? " active" : ""}${hover}`} data-sidebarmainid={g.id}
                onMouseEnter={(e) => enter(g.id, e)} onMouseLeave={() => leave(g.id)}>
                <a className="nav-link pointer" aria-expanded={open} onClick={() => setOpenGroup(open ? null : g.id)}>
                  <i className={`menu-icon ${g.icon}`} /><span className="menu-title">{g.title}</span><i className="menu-arrow" />
                </a>
                <div className={`collapse sidebar_sub_active_collapse_divs${open || hover ? " show" : ""}`} data-sidebarmainid={g.id}>
                  <ul className="nav flex-column sub-menu">
                    {g.items.map((it) => (
                      <li key={it.id} className="nav-item">
                        <a className={`nav-link sidebar_sub_active_class_divs pointer${isCur && String(current?.subId) === String(it.id) ? " active" : ""}`}
                          data-sidebarmainid={g.id} data-sidebarsubid={it.id} onClick={() => go(it.path)}>{it.title}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          }
          const it = g.items[0];
          return (
            <li key={g.id} className={`nav-item sidebar_sub_active_class_divs_main${isCur ? " active" : ""}${hover}`} data-sidebarmainid={g.id}
              onMouseEnter={(e) => enter(g.id, e)} onMouseLeave={() => leave(g.id)}>
              <a className="nav-link pointer" onClick={() => go(it.path)}>
                <i className={`menu-icon ${g.icon}`} /><span className="menu-title">{g.title}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="sidebar-logout-wrap">
        <button type="button" className="btn btn-sm btn-danger" onClick={onLogout}>
          <i className="fa-solid fa-arrow-right-from-bracket" /> <span className="sidebar-left-logout-text">Logout</span>
        </button>
      </div>
    </nav>
  );
}
