/* =============================================================================
 * FILE    : src/routes/menuConfig.js
 * PURPOSE : ONE MENU PER ROLE (left sidebar, top-bar title, bottom dock, routes).
 *           Every role has its own page folder (src/pages/<role>/) and its own
 *           URL prefix (/admin, /tenant, /instructor, /student, /parent). A user
 *           only ever gets the menu of his / her role; inside it, each page is
 *           shown when the user's permission group holds ANY of `permid`
 *           (0 = every logged-in user). The Main Admin edits those permissions
 *           in Settings -> Permission.
 *
 *   group : id, title, icon, dock (tablet / phone dock, max 4), dockLabel
 *   item  : id, permid [ids], title (sidebar), topTitle (top bar + tab), path
 *
 * NEW PAGE: add an item here + a <Route> in AppRoutes.jsx + permission rows in the DB.
 * ========================================================================== */
import { PERM } from "../utils/permissions.js";

const P = PERM;
const all = (o) => Object.values(o);

const PROFILE = {
  id: 9500, title: "My Profile", icon: "fas fa-user",
  items: [{ id: 1000, permid: [P.PROFILE.view_own, P.PROFILE.view_all], title: "Profile", topTitle: "My Profile", path: "/profile" }],
};

const NOTIFICATIONS = {
  id: 9400, title: "Notifications", icon: "fas fa-bell",
  items: [{ id: 1000, permid: [P.NOTIFICATION.view, P.NOTIFICATION.manage], title: "Notifications", topTitle: "Notifications", path: "/notifications" }],
};

/* staff (admin / tenant / instructor) share the same module set, own prefixes */
const staffMenu = (prefix, label, { settings }) => [
  { id: 1000, title: "Dashboard", icon: "fas fa-gauge-high", dock: true, dockLabel: "Home",
    items: [{ id: 1000, permid: [P.DASHBOARD.view], title: "Dashboard", topTitle: `${label} - Dashboard`, path: `/${prefix}/dashboard` }] },
  { id: 2000, title: "Courses", icon: "fas fa-book", dock: true, dockLabel: "Courses",
    items: [{ id: 1000, permid: all(P.COURSE), title: "Courses", topTitle: `${label} - Courses`, path: `/${prefix}/courses` }] },
  { id: 2200, title: "People", icon: "fas fa-user-group",
    items: [
      { id: 1000, permid: all(P.STUDENT), title: "Students", topTitle: `${label} - Students`, path: `/${prefix}/students` },
      ...(prefix === "instructor" ? [] : [{ id: 2000, permid: all(P.INSTRUCTOR), title: "Instructors", topTitle: `${label} - Instructors`, path: `/${prefix}/instructors` }]),
    ] },
  { id: 2500, title: "Batches", icon: "fas fa-layer-group",
    items: [{ id: 1000, permid: all(P.BATCH), title: "Batches", topTitle: `${label} - Batches`, path: `/${prefix}/batches` }] },
  { id: 3000, title: "Lessons", icon: "fas fa-book-open-reader",
    items: [{ id: 1000, permid: all(P.LESSON), title: "Lessons", topTitle: `${label} - Lessons`, path: `/${prefix}/lessons` }] },
  { id: 4000, title: "Live Classes", icon: "fas fa-video", dock: true, dockLabel: "Classes",
    items: [{ id: 1000, permid: all(P.LIVE_CLASS), title: "Live Classes", topTitle: `${label} - Live Classes`, path: `/${prefix}/live-classes` }] },
  { id: 5000, title: "Attendance", icon: "fas fa-clipboard-user",
    items: [{ id: 1000, permid: all(P.ATTENDANCE), title: "Attendance", topTitle: `${label} - Attendance`, path: `/${prefix}/attendance` }] },
  { id: 6000, title: "Exams", icon: "fas fa-file-pen", dock: true, dockLabel: "Exams",
    items: [{ id: 1000, permid: [P.EXAM.view, P.EXAM.add, P.EXAM.edit, P.EXAM.del, P.EXAM.grade], title: "Exams", topTitle: `${label} - Exams`, path: `/${prefix}/exams` }] },
  ...(settings ? [{
    id: 9000, title: "Settings", icon: "fas fa-gear",
    items: [
      { id: 2000, permid: all(P.USERS), title: "Users", topTitle: `${label} - Users`, path: `/${prefix}/users` },
      { id: 3000, permid: all(P.PERMISSION_GROUP), title: "Permission", topTitle: `${label} - Permission Groups`, path: `/${prefix}/permission-groups` },
      { id: 4000, permid: [P.INTEGRATION.manage], title: "Integrations", topTitle: `${label} - Integrations`, path: `/${prefix}/integrations` },
    ],
  }] : []),
  NOTIFICATIONS,
  PROFILE,
];

export const MENUS = {
  admin: staffMenu("admin", "Admin", { settings: true }),
  tenant: staffMenu("tenant", "Tenant", { settings: true }),
  instructor: staffMenu("instructor", "Instructor", { settings: false }),
  student: [
    { id: 1000, title: "Dashboard", icon: "fas fa-gauge-high", dock: true, dockLabel: "Home",
      items: [{ id: 1000, permid: [P.DASHBOARD.view], title: "Dashboard", topTitle: "My Dashboard", path: "/student/dashboard" }] },
    { id: 2000, title: "My Courses", icon: "fas fa-book", dock: true, dockLabel: "Courses",
      items: [{ id: 1000, permid: [P.COURSE.view], title: "My Courses", topTitle: "My Courses", path: "/student/courses" }] },
    { id: 3000, title: "Lessons", icon: "fas fa-book-open-reader",
      items: [{ id: 1000, permid: [P.LESSON.view], title: "Lessons", topTitle: "My Lessons", path: "/student/lessons" }] },
    { id: 4000, title: "Live Classes", icon: "fas fa-video", dock: true, dockLabel: "Classes",
      items: [{ id: 1000, permid: [P.LIVE_CLASS.view], title: "Live Classes", topTitle: "My Live Classes", path: "/student/live-classes" }] },
    { id: 5000, title: "Attendance", icon: "fas fa-clipboard-user",
      items: [{ id: 1000, permid: [P.ATTENDANCE.view], title: "Attendance", topTitle: "My Attendance", path: "/student/attendance" }] },
    { id: 6000, title: "Exams", icon: "fas fa-file-pen", dock: true, dockLabel: "Exams",
      items: [{ id: 1000, permid: [P.EXAM.view, P.EXAM.take], title: "Exams & Results", topTitle: "My Exams & Results", path: "/student/exams" }] },
    NOTIFICATIONS,
    PROFILE,
  ],
  parent: [
    { id: 1000, title: "Dashboard", icon: "fas fa-gauge-high", dock: true, dockLabel: "Home",
      items: [{ id: 1000, permid: [P.DASHBOARD.view], title: "Dashboard", topTitle: "Parent Dashboard", path: "/parent/dashboard" }] },
    { id: 2000, title: "Courses", icon: "fas fa-book", dock: true, dockLabel: "Courses",
      items: [{ id: 1000, permid: [P.COURSE.view], title: "Children's Courses", topTitle: "Children's Courses", path: "/parent/courses" }] },
    { id: 3000, title: "Lessons", icon: "fas fa-book-open-reader",
      items: [{ id: 1000, permid: [P.LESSON.view], title: "Lessons", topTitle: "Course Lessons", path: "/parent/lessons" }] },
    { id: 4000, title: "Live Classes", icon: "fas fa-video", dock: true, dockLabel: "Classes",
      items: [{ id: 1000, permid: [P.LIVE_CLASS.view], title: "Class Schedule", topTitle: "Class Schedule", path: "/parent/live-classes" }] },
    { id: 5000, title: "Attendance", icon: "fas fa-clipboard-user",
      items: [{ id: 1000, permid: [P.ATTENDANCE.view], title: "Attendance", topTitle: "Children's Attendance", path: "/parent/attendance" }] },
    { id: 6000, title: "Results", icon: "fas fa-square-poll-vertical", dock: true, dockLabel: "Results",
      items: [{ id: 1000, permid: [P.EXAM.view], title: "Exams & Results", topTitle: "Exams & Results", path: "/parent/exams" }] },
    NOTIFICATIONS,
    PROFILE,
  ],
};

export const menuFor = (role) => MENUS[role] || [PROFILE];

export const DOCK_MAX_ITEMS = 4;

/* every page as a flat list: { mainId, subId, group, item } */
export const flatMenu = (menu) =>
  menu.flatMap((g) => g.items.map((it) => ({ mainId: g.id, subId: it.id, group: g, item: it })));

export const findByPath = (path, menu) => flatMenu(menu).find((e) => e.item.path === path) || null;

/* "/tenant/courses" -> "tenant" (null for shared pages such as /profile) */
export const roleOfPath = (path) => {
  const seg = String(path).split("/")[1];
  return Object.keys(MENUS).includes(seg) ? seg : null;
};
