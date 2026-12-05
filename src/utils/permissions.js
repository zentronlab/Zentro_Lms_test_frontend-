/* =============================================================================
 * FILE    : src/utils/permissions.js
 * PURPOSE : Permission ids (user_permission_list.id), roles, and the check used
 *           to hide menu items, routes and buttons. The API re-checks every
 *           request (and filters rows by role); hiding is only for the UI.
 * ========================================================================== */
export const PERM = {
  USERS:            { view: 1,  add: 2,  edit: 3,  del: 4 },
  PERMISSION_GROUP: { view: 5,  add: 6,  edit: 7,  del: 8 },
  DASHBOARD:        { view: 9 },
  COURSE:           { view: 101, add: 102, edit: 103, del: 104 },
  ENROLLMENT:       { view: 105, add: 106, del: 107 },
  LESSON:           { view: 111, add: 112, edit: 113, del: 114 },
  LIVE_CLASS:       { view: 121, add: 122, edit: 123, del: 124 },
  ATTENDANCE:       { view: 131, mark: 132 },
  EXAM:             { view: 141, add: 142, edit: 143, del: 144, grade: 145, take: 146 },
  INTEGRATION:      { zoom: 151, dyte: 152, gmeet: 153, classroom: 154, link: 155, manage: 156 },
  BATCH:            { view: 161, add: 162, edit: 163, del: 164 },
  STUDENT:          { view: 171, add: 172, edit: 173, del: 174 },
  INSTRUCTOR:       { view: 181, add: 182, edit: 183, del: 184 },
  NOTIFICATION:     { view: 191, manage: 192 },
  PROFILE:          { view_own: 201, edit_own: 202, view_students: 203, view_instructors: 204, view_parents: 205, view_all: 206 },
};

/* every page folder = one role; the user's permission group decides the role */
export const ROLES = ["admin", "tenant", "instructor", "student", "parent"];
export const ROLE_LABEL = { admin: "Main Admin", tenant: "Tenant", instructor: "Instructor", student: "Student", parent: "Parent" };
export const isStaffRole = (role) => role === "admin" || role === "tenant" || role === "instructor";

/* true when the user has ANY of the ids. 0 (or [0]) = every logged-in user. */
export const hasPermission = (user, ids) => {
  if (!user || !Array.isArray(user.permissions)) return false;
  const wanted = (Array.isArray(ids) ? ids : [ids]).map(String);
  if (wanted.includes("0")) return true;
  const mine = user.permissions.map(String);
  return wanted.some((id) => mine.includes(id));
};

/* UI check for whether `viewer` may open `targetRole` / `targetId` profile */
export const canViewProfile = (viewer, targetRole, targetId) => {
  if (!viewer) return false;
  if (targetId && Number(viewer.id) === Number(targetId)) {
    return hasPermission(viewer, [PERM.PROFILE.view_own, PERM.PROFILE.view_all]);
  }
  if (targetRole === "admin") return viewer.role === "admin" && hasPermission(viewer, PERM.PROFILE.view_all);
  if (targetRole === "tenant") return hasPermission(viewer, PERM.PROFILE.view_all);
  if (targetRole === "instructor") return hasPermission(viewer, [PERM.PROFILE.view_instructors, PERM.PROFILE.view_all]);
  if (targetRole === "student") return hasPermission(viewer, [PERM.PROFILE.view_students, PERM.PROFILE.view_all]);
  if (targetRole === "parent") return hasPermission(viewer, [PERM.PROFILE.view_parents, PERM.PROFILE.view_all]);
  return hasPermission(viewer, PERM.PROFILE.view_all);
};
