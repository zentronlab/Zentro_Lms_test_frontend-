/* =============================================================================
 * FILE    : src/context/AuthContext.jsx
 * PURPOSE : Logged-in user + permissions for the whole app.
 *   - on start: GET /api/auth/me (the HTTP-only cookie decides) -> user or null
 *   - login(username, password, keep) / logout()
 *   - SESSION EXPIRY: api.js fires "zentro:session-expired" on any 401 -> the user is
 *     cleared, the login page opens with the message, and after logging in again the
 *     user returns to the page they were on
 *   - can(ids) -> permission check used for menus, routes and buttons
 * ========================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService.js";
import { SESSION_EXPIRED_EVENT } from "../services/api.js";
import { authTokenClear, authTokenSet } from "../utils/storage.js";
import { hasPermission } from "../utils/permissions.js";
import { useTheme } from "./ThemeContext.jsx";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const theme = useTheme();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);       // first /auth/me still running
  const [notice, setNotice] = useState("");             // message for the login page

  const signIn = useCallback((u) => {
    if (!u) { setUser(null); return; }
    const { token: _t, ...clean } = u;
    setUser(clean);
    theme.applyUserPref(clean?.pref);
  }, [theme]);

  useEffect(() => {
    let alive = true;
    authService.me()
      .then((r) => { if (alive) { if (r.data) signIn(r.data); else setUser(null); } })
      .catch(() => { if (alive) setUser(null); })
      .finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onExpired = (e) => {
      authTokenClear();
      theme.stopSaving();
      setUser((cur) => { if (cur) setNotice(e.detail?.message || "Your session has expired. Please login again."); return null; });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [theme]);

  const login = useCallback(async (username, password, keep) => {
    const r = await authService.login({ username, password, keep: keep ? 1 : 0 });
    authTokenSet(r.data?.token, keep);
    setNotice("");
    signIn(r.data);
    return r;
  }, [signIn]);

  const loginWithOtp = useCallback(async (challengeToken, otp, keep) => {
    const r = await authService.verifyOtp({ challengeToken, otp, keep: keep ? 1 : 0 });
    authTokenSet(r.data?.token, keep);
    setNotice("");
    signIn(r.data);
    return r;
  }, [signIn]);

  const logout = useCallback(async () => {
    try { await authService.logout(); } catch { /* cookie cleared server side or already gone */ }
    authTokenClear();
    theme.stopSaving();
    setNotice("");
    setUser(null);
  }, [theme]);

  /* re-read the user (after own profile / password changes) */
  const refresh = useCallback(async () => {
    const r = await authService.me();
    setUser(r.data || null);
    return r.data || null;
  }, []);

  const value = useMemo(() => ({
    user, checking, notice, setNotice, login, loginWithOtp, logout, refresh,
    can: (ids) => hasPermission(user, ids),
  }), [user, checking, notice, login, loginWithOtp, logout, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
