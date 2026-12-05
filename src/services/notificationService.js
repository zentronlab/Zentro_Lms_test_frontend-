/* =============================================================================
 * FILE    : src/services/notificationService.js -> /api/notifications
 * ========================================================================== */
import { apiGet, apiPut, apiDelete } from "./api.js";

export const notificationService = {
  list: (params) => apiGet("/notifications", params),
  unreadCount: () => apiGet("/notifications/unread-count"),
  markRead: (id) => apiPut(`/notifications/${id}/read`),
  markAllRead: () => apiPut("/notifications/read-all"),
  remove: (id) => apiDelete(`/notifications/${id}`),
  clearAll: () => apiDelete("/notifications/clear"),
};
