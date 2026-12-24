/* =============================================================================
 * FILE    : src/utils/storage.js - safe localStorage + cookie helpers
 * ========================================================================== */
export const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

const TOKEN_KEY = "zentro_auth_token";
export const authTokenGet = () => {
  try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
};
export const authTokenClear = () => {
  try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ }
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ }
};
export const authTokenSet = (token, keep = false) => {
  authTokenClear();
  if (!token) return;
  try { (keep ? localStorage : sessionStorage).setItem(TOKEN_KEY, token); } catch { /* private mode */ }
};

export const cookieGet = (name) => {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/[.$?*|{}()[\]\\/+^]/g, "\\$&") + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
};
/* empty value deletes the cookie; otherwise kept 1 year (zentro_table column layouts) */
export const cookieSet = (name, value) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${value ? 31536000 : 0}; SameSite=Lax`;
};
