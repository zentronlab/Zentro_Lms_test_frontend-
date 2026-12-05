/* =============================================================================
 * FILE    : src/services/peopleService.js   -> /api/students, /api/instructors
 * ========================================================================== */
import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

const people = (base) => ({
  list: (params) => apiGet(base, params),
  get: (id) => apiGet(`${base}/${id}`),
  groups: () => apiGet(`${base}/groups`),
  save: (id, body) => (Number(id) > 0 ? apiPut(`${base}/${id}`, body) : apiPost(base, body)),
  remove: (id) => apiDelete(`${base}/${id}`),
});

export const studentService = people("/students");
export const instructorService = people("/instructors");
