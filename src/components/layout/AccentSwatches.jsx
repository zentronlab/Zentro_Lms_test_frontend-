/* =============================================================================
 * FILE    : src/components/layout/AccentSwatches.jsx
 * PURPOSE : Round colour buttons for every accent, in 3 groups (dark / light /
 *           white menu) - liri_accent_swatches_html().
 * ========================================================================== */
import { useTheme } from "../../context/ThemeContext.jsx";

const GROUPS = [{ m: undefined, t: "Dark menu" }, { m: "light", t: "Light menu" }, { m: "white", t: "White menu" }];

export default function AccentSwatches({ onPick }) {
  const { accents, accent, setAccent } = useTheme();
  return (
    <div className="app-swatches-wrap">
      {GROUPS.map((g) => {
        const list = accents.filter((a) => a.menu === g.m);
        if (!list.length) return null;
        return (
          <div key={g.t}>
            <div className="app-swatches-title">{g.t}</div>
            <div className="app-swatches">
              {list.map((a) => {
                const menuCol = a.menu === "light" ? `color-mix(in srgb, ${a.swatch} 14%, #fff)` : a.menu === "white" ? "#fff" : "";
                const bg = menuCol ? `linear-gradient(135deg, ${menuCol} 0 50%, ${a.swatch} 50% 100%)` : a.swatch;
                const on = a.k === accent;
                return (
                  <button key={a.k} type="button" className={`app-swatch${a.menu ? " app-swatch-split" : ""}${on ? " active" : ""}`}
                    title={a.label} aria-label={a.label} style={{ background: bg }}
                    onClick={() => { setAccent(a.k); onPick?.(); }}>
                    {on && <i className="fas fa-check" />}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
