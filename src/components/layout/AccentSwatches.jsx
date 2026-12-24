/* =============================================================================
 * FILE    : src/components/layout/AccentSwatches.jsx
 * PURPOSE : Polished Appearance control with mini live sidebar preview cards
 *           (Dark / Tinted / White) and refined colour swatch grid.
 * ========================================================================== */
import { useState } from "react";
import { Check } from "lucide-react";
import { useTheme } from "../../context/ThemeContext.jsx";

const MENU_STYLES = [
  { key: "dark", label: "Dark", menu: undefined },
  { key: "light", label: "Tinted", menu: "light" },
  { key: "white", label: "White", menu: "white" },
];

function SidebarPreview({ variant, swatch }) {
  const sideBg =
    variant === "dark"
      ? "#0F172A"
      : variant === "light"
        ? `color-mix(in srgb, ${swatch} 14%, #F8FAFC)`
        : "#FFFFFF";
  const sideBorder = variant === "dark" ? "#1E293B" : "#E2E8F0";
  const lineCol = variant === "dark" ? "rgba(255,255,255,0.22)" : "#CBD5E1";

  return (
    <span className="ds-mini-app" aria-hidden="true">
      <span className="ds-mini-side" style={{ background: sideBg, borderColor: sideBorder }}>
        <span className="ds-mini-dot" style={{ background: swatch }} />
        <span className="ds-mini-line" style={{ background: swatch, opacity: 0.9 }} />
        <span className="ds-mini-line" style={{ background: lineCol }} />
        <span className="ds-mini-line short" style={{ background: lineCol }} />
      </span>
      <span className="ds-mini-main">
        <span className="ds-mini-top" />
        <span className="ds-mini-body">
          <span className="ds-mini-card" />
          <span className="ds-mini-card" />
        </span>
      </span>
    </span>
  );
}

export default function AccentSwatches({ onPick }) {
  const { accents, accent, setAccent } = useTheme();
  const currentPreset = accents.find((a) => a.k === accent);
  const initialTab =
    currentPreset?.menu === "light" ? "light" : currentPreset?.menu === "white" ? "white" : "dark";
  const [tab, setTab] = useState(initialTab);

  const activeDef = MENU_STYLES.find((t) => t.key === tab) || MENU_STYLES[0];
  const visible = accents.filter((a) => a.menu === activeDef.menu);
  const activeSwatch = currentPreset?.swatch || "#3730A3";

  const shortName = (label) =>
    String(label || "")
      .replace(/\s*-\s*(light|white)\s*menu$/i, "")
      .trim();

  const pickTab = (t) => {
    setTab(t.key);
    /* If user switches sidebar style, auto-select matching colour when available */
    const baseKey = String(accent).replace(/-(light|white)$/, "");
    const targetKey = t.menu ? `${baseKey}-${t.menu}` : baseKey;
    if (accents.some((a) => a.k === targetKey)) {
      setAccent(targetKey);
    }
  };

  return (
    <div className="ds-appearance-swatches">
      <div className="ds-appearance-label">Sidebar style</div>
      <div className="ds-preview-grid mb-3" role="tablist" aria-label="Sidebar style">
        {MENU_STYLES.map((t) => {
          const isSelected = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`ds-preview-card${isSelected ? " active" : ""}`}
              onClick={() => pickTab(t)}
            >
              <SidebarPreview variant={t.key} swatch={activeSwatch} />
              <span className="ds-preview-label">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="d-flex align-items-center justify-content-between mb-1">
        <div className="ds-appearance-label mb-0">Accent colour</div>
        {currentPreset && (
          <span className="ds-appearance-current">{shortName(currentPreset.label)}</span>
        )}
      </div>

      <div className="ds-swatch-bar">
        {visible.map((a) => {
          const on = a.k === accent;
          return (
            <button
              key={a.k}
              type="button"
              className={`ds-swatch-btn${on ? " active" : ""}`}
              title={shortName(a.label)}
              aria-label={a.label}
              aria-pressed={on}
              style={{ "--sw": a.swatch }}
              onClick={() => { setAccent(a.k); onPick?.(); }}
            >
              <span className="ds-swatch-fill" style={{ background: a.swatch }}>
                {on && <Check size={12} strokeWidth={3} color="#fff" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
