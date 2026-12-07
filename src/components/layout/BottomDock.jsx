/* =============================================================================
 * FILE    : src/components/layout/BottomDock.jsx
 * PURPOSE : Floating bottom dock for tablets / phones (below 1200px; style.css §21
 *           shows it and hides the left menu). Built from the same (permission
 *           filtered) menu: groups with dock:true (max 4) + "More" (other groups,
 *           accent colours, theme, density, logout).
 *   Tap: 1 page -> opens it; 2+ pages -> pop-up list above the dock; tap again,
 *   outside, Escape or growing past the breakpoint closes it.
 * ========================================================================== */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DOCK_MAX_ITEMS } from "../../routes/menuConfig.js";
import { useTheme } from "../../context/ThemeContext.jsx";
import AccentSwatches from "./AccentSwatches.jsx";

const DOCK_MAX_WIDTH = 1199.98;

export default function BottomDock({ menu, current, onLogout }) {
  const navigate = useNavigate();
  const theme = useTheme();
  const [openFor, setOpenFor] = useState(null);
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

  /* centre the pop-up above the tapped button, kept inside the screen */
  useLayoutEffect(() => {
    if (!openFor || !popRef.current) return;
    const b = btnRefs.current[openFor].getBoundingClientRect();
    const d = dockRef.current.getBoundingClientRect();
    const w = popRef.current.offsetWidth, vw = document.documentElement.clientWidth;
    const left = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), vw - w - 8);
    setPos({ left, bottom: window.innerHeight - d.top + 10, arrow: b.left + b.width / 2 - left });
  }, [openFor]);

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
      <nav id="liri_app_dock" className="app-dock d-print-none" aria-label="Main menu" ref={dockRef}>
        {docked.map((g) => (
          <button key={g.id} type="button" ref={(el) => { btnRefs.current[String(g.id)] = el; }}
            className={`app-dock-btn${activeKey === String(g.id) ? " active" : ""}${openFor === String(g.id) ? " open" : ""}`}
            data-dock-main={g.id} onClick={() => tap(g)}>
            <i className={g.icon} /><span>{g.dockLabel || g.title}</span>
          </button>
        ))}
        <button type="button" ref={(el) => { btnRefs.current.more = el; }}
          className={`app-dock-btn${activeKey === "more" ? " active" : ""}${openFor === "more" ? " open" : ""}`}
          data-dock-main="more" onClick={() => setOpenFor((o) => (o === "more" ? null : "more"))}>
          <i className="fas fa-grip" /><span>More</span>
        </button>
      </nav>
      <div id="liri_app_dock_pop" ref={popRef} role="menu"
        className={`app-dock-pop d-print-none${openFor ? " show" : ""}${openFor === "more" ? " app-dock-pop-wide" : ""}`}
        style={{ left: pos.left, bottom: pos.bottom, "--arrow-x": `${pos.arrow}px` }}>
        {openFor && (
          <div className="app-dock-pop-inner">
            {openFor === "more" && (
              <div className="app-dock-more-head">
                <div><strong>Explore menu</strong><small>Quick access to all modules</small></div>
                <button type="button" aria-label="Close menu" onClick={close}><i className="fas fa-xmark" /></button>
              </div>
            )}
            {group && (
              <>
                <div className="app-dock-pop-title">{group.title}</div>
                {group.items.map((it) => (
                  <a key={it.id} className={`app-dock-pop-item${isOn(group, it) ? " active" : ""}`} role="menuitem" onClick={() => go(it.path)}>
                    <span>{it.title}</span>{isOn(group, it) && <i className="fas fa-check" />}
                  </a>
                ))}
              </>
            )}
            {openFor === "more" && (
              <>
                {more.map((g) => (
                  <section className="app-dock-more-section" key={g.id}>
                    <div className="app-dock-pop-title"><i className={`${g.icon} me-2`} />{g.title}</div>
                    <div className="app-dock-more-grid">
                      {g.items.map((it) => (
                        <a key={it.id} className={`app-dock-pop-item${isOn(g, it) ? " active" : ""}`} role="menuitem" onClick={() => go(it.path)}>
                          <span>{it.title}</span>{isOn(g, it) && <i className="fas fa-check" />}
                        </a>
                      ))}
                    </div>
                  </section>
                ))}
                <div className="app-dock-pop-title">Accent colour</div>
                <AccentSwatches />
                <div className="app-dock-pop-title">Display</div>
                <div className="app-dock-pop-grid">
                  <a className="app-dock-pop-tile" onClick={() => { theme.toggleTheme(); close(); }}><i className="fas fa-circle-half-stroke" /><span>Theme</span></a>
                  <a className="app-dock-pop-tile" onClick={() => { theme.toggleDensity(); close(); }}><i className="fas fa-table-cells" /><span>Density</span></a>
                  <a className="app-dock-pop-tile text-danger" onClick={() => { close(); onLogout(); }}><i className="fas fa-arrow-right-from-bracket" /><span>Logout</span></a>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
