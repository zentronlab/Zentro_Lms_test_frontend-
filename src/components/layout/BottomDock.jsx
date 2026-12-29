/* =============================================================================
 * FILE    : src/components/layout/BottomDock.jsx
 * PURPOSE : Floating bottom dock for tablets / phones. Uses the permission-
 *           filtered role menu. More opens a scrollable accordion navigator.
 * ========================================================================== */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, X, ChevronDown, Check, SunMoon, SlidersHorizontal, LogOut } from "lucide-react";
import { DOCK_MAX_ITEMS } from "../../routes/menuConfig.js";
import { useTheme } from "../../context/ThemeContext.jsx";
import AccentSwatches from "./AccentSwatches.jsx";
import NavIcon from "../common/NavIcon.jsx";

const DOCK_MAX_WIDTH = 1199.98;

export default function BottomDock({ menu, current, onLogout }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const [openFor, setOpenFor] = useState(null);
  const [expandedMoreGroup, setExpandedMoreGroup] = useState(null);
  const [pos, setPos] = useState({ left: 8, bottom: 90, arrow: 0 });
  const dockRef = useRef(null);
  const popRef = useRef(null);
  const btnRefs = useRef({});

  let docked = menu.filter((g) => g.dock);
  if (!docked.length) docked = menu.slice(0, DOCK_MAX_ITEMS);
  docked = docked.slice(0, DOCK_MAX_ITEMS);
  const more = menu.filter((g) => !docked.includes(g));

  const close = () => setOpenFor(null);
  useEffect(() => {
    if (!openFor) return undefined;
    const onDown = (e) => { if (dockRef.current?.contains(e.target) || popRef.current?.contains(e.target)) return; close(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    const onResize = () => { if (!window.matchMedia(`(max-width: ${DOCK_MAX_WIDTH}px)`).matches) close(); };
    document.addEventListener("click", onDown); document.addEventListener("keydown", onKey); window.addEventListener("resize", onResize);
    return () => { document.removeEventListener("click", onDown); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
  }, [openFor]);

  useLayoutEffect(() => {
    if (!openFor || !popRef.current) return;
    const button = btnRefs.current[openFor];
    if (!button || !dockRef.current) return;
    const b = button.getBoundingClientRect();
    const d = dockRef.current.getBoundingClientRect();
    const w = popRef.current.offsetWidth, vw = document.documentElement.clientWidth;
    const left = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), vw - w - 8);
    setPos({ left, bottom: window.innerHeight - d.top + 10, arrow: b.left + b.width / 2 - left });
  }, [openFor]);

  useEffect(() => {
    if (openFor === "more") setExpandedMoreGroup(current?.mainId == null ? null : String(current.mainId));
  }, [openFor, current?.mainId]);

  const go = (path) => { close(); navigate(path); };
  const isOn = (g, it) => String(current?.mainId) === String(g.id) && String(current?.subId) === String(it.id);
  const tap = (g) => {
    if (openFor === String(g.id)) { close(); return; }
    if (g.items.length === 1) { go(g.items[0].path); return; }
    setOpenFor(String(g.id));
  };

  const activeKey = docked.some((g) => String(g.id) === String(current?.mainId)) ? String(current?.mainId) : "more";
  const group = docked.find((g) => String(g.id) === openFor);

  return (
    <>
      <nav id="zentro_app_dock" className="app-dock d-print-none" aria-label="Main menu" ref={dockRef}>
        {docked.map((g) => (
          <button key={g.id} type="button" ref={(el) => { btnRefs.current[String(g.id)] = el; }}
            className={`app-dock-btn${activeKey === String(g.id) ? " active" : ""}${openFor === String(g.id) ? " open" : ""}`}
            data-dock-main={g.id} onClick={() => tap(g)}>
            <NavIcon name={g.lucide} size={18} strokeWidth={1.9} /><span>{g.dockLabel || g.title}</span>
          </button>
        ))}
        <button type="button" ref={(el) => { btnRefs.current.more = el; }}
          className={`app-dock-btn${activeKey === "more" ? " active" : ""}${openFor === "more" ? " open" : ""}`}
          data-dock-main="more" onClick={() => setOpenFor((o) => (o === "more" ? null : "more"))}>
          <LayoutGrid size={18} strokeWidth={1.9} /><span>More</span>
        </button>
      </nav>
      <div id="zentro_app_dock_pop" ref={popRef} role="menu"
        className={`app-dock-pop d-print-none${openFor ? " show" : ""}${openFor === "more" ? " app-dock-pop-wide" : ""}`}
        style={{ left: pos.left, bottom: pos.bottom, "--arrow-x": `${pos.arrow}px` }}>
        {openFor && (
          <div className="app-dock-pop-inner">
            {openFor === "more" && (
              <div className="app-dock-more-head">
                <div><strong>Explore menu</strong><small>Tap a section to view its pages</small></div>
                <button type="button" aria-label="Close menu" onClick={close}><X size={18} /></button>
              </div>
            )}
            {group && (
              <>
                <div className="app-dock-pop-title">{group.title}</div>
                {group.items.map((it) => (
                  <button type="button" key={it.id} className={`app-dock-pop-item${isOn(group, it) ? " active" : ""}`} role="menuitem" onClick={() => go(it.path)}>
                    <span>{it.title}</span>{isOn(group, it) && <Check size={15} />}
                  </button>
                ))}
              </>
            )}
            {openFor === "more" && (
              <>
                {more.map((g) => {
                  const expanded = expandedMoreGroup === String(g.id);
                  const containsCurrent = String(current?.mainId) === String(g.id);
                  return (
                    <section className={`app-dock-more-section${expanded ? " expanded" : ""}`} key={g.id}>
                      <button type="button" className={`app-dock-more-trigger${containsCurrent ? " active" : ""}`}
                        aria-expanded={expanded} onClick={() => setExpandedMoreGroup((id) => id === String(g.id) ? null : String(g.id))}>
                        <span className="app-dock-more-trigger-label"><NavIcon name={g.lucide} size={17} /><strong>{g.title}</strong></span>
                        <ChevronDown size={16} className={`app-dock-more-chevron${expanded ? " rotated" : ""}`} />
                      </button>
                      {expanded && (
                        <div className="app-dock-more-grid">
                          {g.items.map((it) => (
                            <button type="button" key={it.id} className={`app-dock-pop-item${isOn(g, it) ? " active" : ""}`} role="menuitem" onClick={() => go(it.path)}>
                              <span>{it.title}</span>{isOn(g, it) && <Check size={14} />}
                            </button>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
                <div className="app-dock-pop-title">Accent colour</div>
                <AccentSwatches />
                <div className="app-dock-pop-title">Display</div>
                <div className="app-dock-pop-grid">
                  <button type="button" className="app-dock-pop-tile" onClick={() => { theme.toggleTheme(); close(); }}><SunMoon size={18} /><span>Theme</span></button>
                  <button type="button" className="app-dock-pop-tile" onClick={() => { theme.toggleDensity(); close(); }}><SlidersHorizontal size={18} /><span>Density</span></button>
                  <button type="button" className="app-dock-pop-tile text-danger" onClick={() => { close(); onLogout(); }}><LogOut size={18} /><span>Sign out</span></button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
