/* =============================================================================
 * FILE    : src/config/appConfig.js
 * PURPOSE : Branding + defaults from .env (VITE_*). Replaces the monolith's
 *           functions.get_app_settings() / {{PLACEHOLDER}} templates.
 * ========================================================================== */
const e = import.meta.env;
const v = (key, def = "") => (e[key] !== undefined && e[key] !== null ? String(e[key]) : def);

export const appConfig = {
  API_BASE_URL: v("VITE_API_BASE_URL", "http://localhost:5000/api").replace(/\/+$/, ""),
  APP_NAME: v("VITE_APP_NAME", "LMS"),
  APP_SHORT_NAME: v("VITE_APP_SHORT_NAME", "App"),
  APP_FAVICON: v("VITE_APP_FAVICON", "/favicon.ico"),
  APP_LOGO_WIDE: v("VITE_APP_LOGO_WIDE", "/images/logo_left_top_wide.svg"),
  APP_LOGO_SMALL: v("VITE_APP_LOGO_SMALL", "/images/logo_left_top_small.svg"),
  APP_LOGO_RIGHT: v("VITE_APP_LOGO_RIGHT", ""),
  APP_LOGIN_BG: v("VITE_APP_LOGIN_BG", "/images/lms_login_bg.jpg"),
  LOGIN_WELCOME: v("VITE_LOGIN_WELCOME", "Welcome back!"),
  LOGIN_SUBTITLE: v("VITE_LOGIN_SUBTITLE", "Sign in to continue."),
  LOGIN_HERO_TITLE: v("VITE_LOGIN_HERO_TITLE"),
  LOGIN_HERO_TEXT: v("VITE_LOGIN_HERO_TEXT"),
  LOGIN_HERO_TAGS: v("VITE_LOGIN_HERO_TAGS").split(",").map((s) => s.trim()).filter(Boolean),
  FOOTER_COPYRIGHT: v("VITE_FOOTER_COPYRIGHT"),
  FOOTER_COMPANY: v("VITE_FOOTER_COMPANY"),
  FOOTER_COMPANY_URL: v("VITE_FOOTER_COMPANY_URL"),
  THEME_DEFAULT: v("VITE_THEME_DEFAULT", "light"),
  ACCENT_DEFAULT: v("VITE_ACCENT_DEFAULT", "blue"),
  DENSITY_DEFAULT: v("VITE_DENSITY_DEFAULT", "compact"),
  DEFAULT_MENU_MAIN: v("VITE_DEFAULT_MENU_MAIN", "1000"),
  DEFAULT_MENU_SUB: v("VITE_DEFAULT_MENU_SUB", "1000"),
};

/* rows per page - same list as functions.getitem_per_page_list() */
export const DEFAULT_ITEMS_PER_PAGE = 20;
export const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50, 100, 250, 500, 1000, 2000, 5000];
