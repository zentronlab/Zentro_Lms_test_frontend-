/* =============================================================================
 * FILE    : src/utils/storage.js - safe localStorage + cookie helpers
 * ========================================================================== */
export const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export const cookieGet = (name) => {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/[.$?*|{}()[\]\\/+^]/g, "\\$&") + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
};
/* empty value deletes the cookie; otherwise kept 1 year (liri_table column layouts) */
export const cookieSet = (name, value) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${value ? 31536000 : 0}; SameSite=Lax`;
};
