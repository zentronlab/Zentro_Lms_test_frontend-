/* =============================================================================
 * FILE    : src/services/api.js
 * PURPOSE : One Axios instance for every API call.
 *   - withCredentials: the session is an HTTP-only cookie set by the API
 *   - every response is { success, message, data, pagination?, meta? }; helpers
 *     below return that body, errors are thrown as Error with .message from the API
 *   - SESSION EXPIRY: a 401 on any call except login / me fires "zentro:session-expired"
 *     (AuthContext logs the user out locally and shows the login page with a message)
 * ========================================================================== */
import axios from "axios";
import { appConfig } from "../config/appConfig.js";
import { authTokenClear, authTokenGet } from "../utils/storage.js";

export const SESSION_EXPIRED_EVENT = "zentro:session-expired";
export const NOTIFICATIONS_REFRESH_EVENT = "zentro:notifications-refresh";

const api = axios.create({
  baseURL: appConfig.API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
  headers: { Accept: "application/json" },
});

/* query strings: arrays as repeated keys (catid=1&catid=2), empty values dropped */
api.defaults.paramsSerializer = {
  serialize: (params) => {
    const sp = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, val]) => {
      if (Array.isArray(val)) val.filter((x) => x !== "" && x !== null && x !== undefined).forEach((x) => sp.append(k, x));
      else if (val !== "" && val !== null && val !== undefined) sp.append(k, val);
    });
    return sp.toString();
  },
};

const SILENT_401 = ["/auth/login", "/auth/me", "/auth/logout", "/auth/otp/request", "/auth/otp/verify", "/auth/forgot-password", "/auth/reset-password"];

api.interceptors.request.use((config) => {
  const token = authTokenGet();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => {
    const method = (res.config?.method || "").toLowerCase();
    const url = res.config?.url || "";
    if (["post", "put", "patch", "delete"].includes(method) && !url.includes("/notifications")) {
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_REFRESH_EVENT));
    }
    return res;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    if (status === 401 && !SILENT_401.some((p) => url.endsWith(p))) {
      authTokenClear();
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, {
        detail: { message: error.response?.data?.message || "Your session has expired. Please login again." },
      }));
    }
    const body = error.response?.data;
    const err = new Error(
      body && typeof body.message === "string" && body.message
        ? body.message
        : error.code === "ECONNABORTED" ? "The server took too long to answer. Please try again."
        : error.response ? `Server error (${status}). Please try again.`
        : "Unable to reach the server. Please check your connection.");
    err.status = status || 0;
    err.errors = body?.errors || [];
    return Promise.reject(err);
  },
);

/* thin helpers returning the API envelope { success, message, data, pagination, meta } */
export const apiGet = (url, params, config = {}) => api.get(url, { params, ...config }).then((r) => r.data);
export const apiPost = (url, body, config) => api.post(url, body, config).then((r) => r.data);
export const apiPut = (url, body, config) => api.put(url, body, config).then((r) => r.data);
export const apiDelete = (url, config) => api.delete(url, config).then((r) => r.data);

export default api;
