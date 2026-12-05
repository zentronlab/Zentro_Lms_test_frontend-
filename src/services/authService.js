/* =============================================================================
 * FILE    : src/services/authService.js   -> /api/auth
 * ========================================================================== */
import { apiGet, apiPost } from "./api.js";

export const authService = {
  /* { username, password, keep } -> data = { id, name, email, phone, permid, permissions[], pref{} } */
  login: (credentials) => apiPost("/auth/login", credentials),
  requestOtp: (email) => apiPost("/auth/otp/request", { email }),
  verifyOtp: (payload) => apiPost("/auth/otp/verify", payload),
  logout: () => apiPost("/auth/logout"),
  me: () => apiGet("/auth/me"),
  forgotPassword: (email) => apiPost("/auth/forgot-password", { email }),
  resetPassword: (payload) => apiPost("/auth/reset-password", payload),
};
