/* =============================================================================
 * FILE    : src/context\ThemeContext.jsx
 * PURPOSE : The "look": light / dark theme, accent colour, density and the
 *           collapsed (icons-only) menu. Replaces section 1 of zentro_app.js.
 *   - applied on <html data-bs-theme / data-app-accent / data-app-density> and
 *     <body class="sidebar-icon-only"> so static style.css works unchanged
 *   - remembered in this browser (localStorage, same keys as before) AND saved to the
 *     logged-in user's record (PUT /api/settings/preferences, debounced 0.5 s) so the
 *     same look follows the user to any computer
 *   - `version` increases on every change -> charts re-draw with the new colours
 * ========================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { appConfig } from "../config/appConfig.js";
import { preferenceService } from "../services/settingsService.js";
import { lsGet, lsSet } from "../utils/storage.js";

/* Accent presets - must match style.css section 3. swatch = light-mode primary colour. */
const BASE_ACCENTS = [
  { k: "blue", label: "Steel blue", swatch: "#1d5fa7" }, { k: "indigo", label: "Indigo", swatch: "#3f4fb0" },
  { k: "cyan", label: "Cyan", swatch: "#187c95" }, { k: "teal", label: "Teal", swatch: "#0f7c80" },
  { k: "emerald", label: "Emerald", swatch: "#1f8455" }, { k: "slate", label: "Slate", swatch: "#3d5a73" },
  { k: "violet", label: "Violet", swatch: "#6337ae" }, { k: "plum", label: "Plum", swatch: "#9e479e" },
  { k: "crimson", label: "Crimson", swatch: "#ba2c43" }, { k: "copper", label: "Copper", swatch: "#ba522c" },
  { k: "amber", label: "Amber", swatch: "#aa610e" }, { k: "graphite", label: "Graphite", swatch: "#67717e" },
];
/* light / white left-menu versions ("<colour>-light" / "<colour>-white", style.css 3b) */
const LIGHT_MENU_COLOURS = ["blue", "teal", "emerald", "violet", "crimson", "amber"];
export const ACCENTS = [
  ...BASE_ACCENTS,
  ...LIGHT_MENU_COLOURS.flatMap((k) => {
    const b = BASE_ACCENTS.find((a) => a.k === k);
    return [
      { k: `${k}-light`, label: `${b.label} - light menu`, swatch: b.swatch, menu: "light" },
      { k: `${k}-white`, label: `${b.label} - white menu`, swatch: b.swatch, menu: "white" },
    ];
  }),
];
const ACCENT_KEYS = ACCENTS.map((a) => a.k);

const ThemeContext = createContext(null);

const initial = () => {
  const html = document.documentElement;
  const theme = html.getAttribute("data-bs-theme") === "dark" ? "dark" : "light";
  const accent = ACCENT_KEYS.includes(html.getAttribute("data-app-accent")) ? html.getAttribute("data-app-accent") : (appConfig.ACCENT_DEFAULT || "blue");
  const density = html.getAttribute("data-app-density") === "comfortable" ? "comfortable" : "compact";
  const sidebar = lsGet("zentro_sidebar_icon_only") === "1" && window.innerWidth >= 992 ? "icons" : "full";
  return { theme, accent, density, sidebar };
};

export function ThemeProvider({ children }) {
  const [look, setLook] = useState(initial);
  const [version, setVersion] = useState(0);
  const persistRef = useRef(false);        // true while a user is logged in
  const pending = useRef({});
  const timer = useRef(null);

  /* write the look to the DOM + this browser */
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-bs-theme", look.theme);
    if (look.accent === "blue") html.removeAttribute("data-app-accent"); else html.setAttribute("data-app-accent", look.accent);
    html.setAttribute("data-app-density", look.density);
    document.body.classList.toggle("sidebar-icon-only", look.sidebar === "icons");
    lsSet("zentro_theme", look.theme); lsSet("zentro_accent", look.accent); lsSet("zentro_density", look.density);
    lsSet("zentro_sidebar_icon_only", look.sidebar === "icons" ? "1" : "0");
    setVersion((v) => v + 1);
  }, [look]);

  /* debounced save to the user record (failures ignored - the browser copy still works) */
  const queueSave = useCallback((change) => {
    if (!persistRef.current) return;
    Object.assign(pending.current, change);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const body = pending.current; pending.current = {};
      preferenceService.save(body).catch(() => {});
    }, 500);
  }, []);

  const update = useCallback((change, save = true) => {
    setLook((cur) => ({ ...cur, ...change }));
    if (save) queueSave(change);
  }, [queueSave]);

  const value = useMemo(() => ({
    ...look,
    version,
    accents: ACCENTS,
    setTheme: (t) => update({ theme: t === "dark" ? "dark" : "light" }),
    toggleTheme: () => update({ theme: look.theme === "dark" ? "light" : "dark" }),
    setAccent: (a) => update({ accent: ACCENT_KEYS.includes(a) ? a : "blue" }),
    setDensity: (d) => update({ density: d === "comfortable" ? "comfortable" : "compact" }),
    toggleDensity: () => update({ density: look.density === "compact" ? "comfortable" : "compact" }),
    toggleSidebar: () => update({ sidebar: look.sidebar === "icons" ? "full" : "icons" }),
    /* AuthContext: a user logged in (apply the saved look, start saving) / logged out */
    applyUserPref: (pref) => {
      persistRef.current = true;
      const p = pref || {};
      const change = {};
      if (p.theme === "light" || p.theme === "dark") change.theme = p.theme;
      if (ACCENT_KEYS.includes(p.accent)) change.accent = p.accent;
      if (p.density === "compact" || p.density === "comfortable") change.density = p.density;
      if (p.sidebar === "icons" || p.sidebar === "full") change.sidebar = window.innerWidth >= 992 ? p.sidebar : "full";
      if (Object.keys(change).length) update(change, false);
    },
    stopSaving: () => { persistRef.current = false; clearTimeout(timer.current); pending.current = {}; },
  }), [look, version, update]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/* Read a CSS variable from the current theme, e.g. cssVar('--app-primary') */
export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
