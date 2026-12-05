/* =============================================================================
 * FILE    : src/services/lmsService.js
 *   -> /api/courses, /api/lessons, /api/live-classes, /api/attendance, /api/exams,
 *      /api/batches, /api/integrations
 * The API filters every list by the logged-in user's role, so the same calls
 * serve every role's pages.
 * ========================================================================== */
import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

const crud = (base) => ({
  list: (params) => apiGet(base, params),
  get: (id) => apiGet(`${base}/${id}`),
  save: (id, body) => (Number(id) > 0 ? apiPut(`${base}/${id}`, body) : apiPost(base, body)),
  remove: (id) => apiDelete(`${base}/${id}`),
});

export const courseService = {
  ...crud("/courses"),
  /* manage=true -> only courses the user manages (lessons, batches);
     manage="teach" -> also courses where an instructor teaches a batch (classes, exams) */
  options: (manage = false) => apiGet("/courses/options", manage ? { manage: manage === "teach" ? "teach" : 1 } : {}),
  classroom: (id) => apiPost(`/courses/${id}/classroom`),
  instructors: () => apiGet("/courses/people/instructors"),
  allStudents: () => apiGet("/courses/people/students"),
  students: (id) => apiGet(`/courses/${id}/students`),
  enroll: (id, studentIds) => apiPost(`/courses/${id}/students`, { student_ids: studentIds }),
  unenroll: (id, studentId) => apiDelete(`/courses/${id}/students/${studentId}`),
};

export const lessonService = crud("/lessons");

export const liveClassService = {
  ...crud("/live-classes"),
  join: (id) => apiGet(`/live-classes/${id}/join`),
};

export const batchService = {
  ...crud("/batches"),
  options: (courseId) => apiGet("/batches/options", { course_id: courseId }),
  students: (id) => apiGet(`/batches/${id}/students`),
  saveStudents: (id, studentIds) => apiPut(`/batches/${id}/students`, { student_ids: studentIds }),
};

export const integrationService = {
  available: () => apiGet("/integrations"),
  status: () => apiGet("/integrations/status"),
  test: (key) => apiPost(`/integrations/${key}/test`),
};

export const attendanceService = {
  list: (params) => apiGet("/attendance", params),
  summary: (params) => apiGet("/attendance/summary", params),
  roster: (classId) => apiGet(`/attendance/roster/${classId}`),
  saveRoster: (classId, entries) => apiPut(`/attendance/roster/${classId}`, { entries }),
};

export const examService = {
  ...crud("/exams"),
  questions: (id) => apiGet(`/exams/${id}/questions`),
  saveQuestions: (id, questions) => apiPut(`/exams/${id}/questions`, { questions }),
  results: (id) => apiGet(`/exams/${id}/results`),
  saveMarks: (id, entries) => apiPut(`/exams/${id}/marks`, { entries }),
  start: (id) => apiPost(`/exams/${id}/start`),
  submit: (id, answers) => apiPost(`/exams/${id}/submit`, { answers }),
};
