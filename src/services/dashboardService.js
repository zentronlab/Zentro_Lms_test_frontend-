/* =============================================================================
 * FILE    : src/services/dashboardService.js   -> /api/dashboard
 * ========================================================================== */
import { apiGet } from "./api.js";

export const dashboardService = {
  /* the API answers with the dashboard of the user's role: { role, updated, ... } */
  get: () => apiGet("/dashboard"),
};
