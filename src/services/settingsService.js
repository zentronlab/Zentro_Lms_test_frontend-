/* =============================================================================
 * FILE    : src/services/settingsService.js   -> /api/settings, /api/uploads
 * ========================================================================== */
import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

export const userService = {
  list: (params) => apiGet("/settings/users", params),
  get: (id) => apiGet(`/settings/users/${id}`),
  save: (id, body) => (Number(id) > 0 ? apiPut(`/settings/users/${id}`, body) : apiPost("/settings/users", body)),
  remove: (id) => apiDelete(`/settings/users/${id}`),
};

export const permissionGroupService = {
  list: (params) => apiGet("/settings/permission-groups", params),
  options: () => apiGet("/settings/permission-groups/options"),
  permissions: () => apiGet("/settings/permissions"),
  get: (id) => apiGet(`/settings/permission-groups/${id}`),
  save: (id, body) => (Number(id) > 0 ? apiPut(`/settings/permission-groups/${id}`, body) : apiPost("/settings/permission-groups", body)),
  remove: (id) => apiDelete(`/settings/permission-groups/${id}`),
};

export const profileService = {
  get: (id) => (id ? apiGet(`/settings/profile/${id}`) : apiGet("/settings/profile")),
  update: (body) => apiPut("/settings/profile", body),
  changePassword: (body) => apiPut("/settings/profile/password", body),
  resetPassword: () => apiPost("/settings/profile/reset-password"),
};

export const preferenceService = {
  get: () => apiGet("/settings/preferences"),
  save: (pref) => apiPut("/settings/preferences", pref),
};

export const uploadService = {
  /* file -> { filename, url, signed_url?, size, mimetype, originalname, driver } ; onProgress(percent) */
  upload: (file, onProgress) => {
    const fd = new FormData();
    fd.append("file", file);
    return apiPost("/uploads", fd, {
      onUploadProgress: (e) => { if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100)); },
    });
  },
  getSignedUrl: (name, expiresIn) =>
    apiGet(`/uploads/${encodeURIComponent(name)}/url`, expiresIn ? { expires_in: expiresIn } : undefined),
};
