/* =============================================================================
 * FILE    : src/pages/settings/PermissionGroupsPage.jsx
 * ROUTES  : /admin/permission-groups, /tenant/permission-groups
 * PURPOSE : Settings -> Permission groups. A group = name + role + status + list of
 *           permission ids. Shown as a card grid (one card per group: role, users,
 *           modules it can open); the editor is a role picker + permission matrix
 *           (one row per module, one toggle per action).
 * API     : GET/POST/PUT/DELETE /api/settings/permission-groups,
 *           GET /api/settings/permissions (matrix rows, grouped by "name")
 * PERMS   : 5 View, 6 Add, 7 Edit, 8 Delete (buttons hidden without them)
 * RULES   : group id 1 (Main Admin) cannot be edited or deleted (it always has
 *           every permission). The 5 compulsory groups (Main Admin, Tenant,
 *           Instructor, Student, Parent) cannot be deleted and keep their name,
 *           role and status; the Main Admin decides what each of them may open and
 *           do by switching permissions on. Extra groups can be added for any
 *           non-admin role.
 * VALIDATION
 *   client : "required" on name
 *   server : name, status and at least one permission ("Please provide all fields")
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useListQuery } from "../../hooks/useListQuery.js";
import { useRecord } from "../../hooks/useRecord.js";
import { permissionGroupService } from "../../services/settingsService.js";
import { PERM, ROLE_LABEL } from "../../utils/permissions.js";
import { SearchPanel, FilterField, SearchInput, SearchButtons, ResultBox } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import FormModal, { ConfirmDeleteModal } from "../../components/modals/FormModal.jsx";
import { ActBtn, ROLE_ICON, RoleChip, toneOf } from "../../components/common/Cells.jsx";
import { PageHead, Badge } from "../../features/lms/shared.jsx";

const P = PERM.PERMISSION_GROUP;
const MAIN_ADMIN_GROUP_ID = 1;
const STATUS_FILTER = [{ value: "", label: "-- ALL --" }, { value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
const EMPTY = { name: "", role: "student", status: "Active", perm: [], is_system: false };
const PICK_ROLES = ["tenant", "instructor", "student", "parent"];
const ROLE_TABS = [{ value: "", label: "All", icon: "fas fa-layer-group" }, ...Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label, icon: ROLE_ICON[value] }))];
const ROLE_HINT = {
  tenant: "Runs the institute: every course, users",
  instructor: "Teaches: only own courses",
  student: "Learns: enrolled courses only",
  parent: "Follows linked children",
};
export const MODULE_ICON = {
  Users: "fas fa-users", "Users List": "fas fa-users", "Permission Group": "fas fa-shield-halved", Dashboard: "fas fa-gauge", Courses: "fas fa-book-open",
  Enrollment: "fas fa-user-plus", Lessons: "fas fa-layer-group", "Live Classes": "fas fa-video", Attendance: "fas fa-clipboard-user", Exams: "fas fa-file-pen",
  Integrations: "fas fa-plug", Batches: "fas fa-people-roof", Students: "fas fa-user-graduate", Instructors: "fas fa-chalkboard-user",
  Notifications: "fas fa-bell", Profiles: "fas fa-id-badge",
};
const ACTION_ICON = { View: "fas fa-eye", Add: "fas fa-plus", Edit: "fas fa-pen", Delete: "fas fa-trash-can", Mark: "fas fa-check", "Enter Marks": "fas fa-marker", "Take Exam": "fas fa-play",
  "Use Zoom": "fas fa-video", "Use Dyte": "fas fa-people-group", "Use Google Meet": "fab fa-google", "Google Classroom": "fas fa-chalkboard",
  "Paste Meeting Link": "fas fa-link", Manage: "fas fa-sliders",
  "View Own": "fas fa-user", "Edit Own": "fas fa-user-pen", "View Students": "fas fa-user-graduate",
  "View Instructors": "fas fa-chalkboard-user", "View Parents": "fas fa-people-roof", "View All": "fas fa-users-viewfinder" };

/* "Courses : View" strings -> [{ name, count }] */
const modulesOf = (list) => {
  const out = [];
  (list || []).forEach((p) => {
    const name = String(p).split(" : ")[0];
    const m = out.find((x) => x.name === name);
    if (m) m.count += 1; else out.push({ name, count: 1 });
  });
  return out;
};

export default function PermissionGroupsPage() {
  const { can } = useAuth();
  const q = useListQuery(permissionGroupService.list, { search: "", role: "", status: "", items_per_page: 100 });
  const [edit, setEdit] = useState(null);      // { id } while the add / edit pop-up is open
  const [del, setDel] = useState(null);        // { id } while the delete pop-up is open
  const isLocked = (r) => r.locked || Number(r.id) === MAIN_ADMIN_GROUP_ID;

  return (
    <>
      <PageHead title="Permission Groups" subtitle="Decide what each role can open and do" />
      <div className="ui-seg mb-3 flex-wrap">
        {ROLE_TABS.map((t) => (
          <button key={t.value} type="button" className={q.filters.role === t.value ? "on" : ""} onClick={() => q.setFilter("role", t.value)}>
            <i className={t.icon} />{t.label}
          </button>
        ))}
      </div>
      <SearchPanel
        formId={1}
        filters={(
          <>
            <FilterField label="Search" className="col-12 col-md-6 col-xl-4">
              <SearchInput placeholder="Group name.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Status" className="col-12 col-md-6 col-xl-3">
              <SelectPicker name="status" className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <SearchButtons addLabel="New group" onAdd={can(P.add) ? () => setEdit({ id: 0 }) : null} onRefresh={() => q.search(1)} onReset={q.reset} print={false} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          {!q.rows.length ? (
            <div className="ui-empty"><i className="fas fa-shield-halved" /><div>No permission groups match.</div></div>
          ) : (
            <div className="ui-group-grid">
              {q.rows.map((r) => {
                const mods = modulesOf(r.permissions);
                const locked = isLocked(r);
                return (
                  <div key={r.id} className={`ui-group-card ui-role-${r.role}${r.status !== "Active" ? " is-inactive" : ""}`}>
                    <div className="ui-group-top">
                      <span className="ui-group-icon"><i className={ROLE_ICON[r.role] || "fas fa-users"} /></span>
                      <div className="min-w-0 flex-grow-1">
                        <div className="ui-group-name">{r.name}</div>
                        <div className="ui-group-meta">
                          <RoleChip role={r.role} label={r.role_label} />
                          <Badge value={r.status} />
                        </div>
                      </div>
                    </div>
                    <div className="ui-group-figs">
                      <div className="ui-group-fig"><b>{r.users}</b><span>{Number(r.users) === 1 ? "user" : "users"}</span></div>
                      <div className="ui-group-fig"><b>{r.role === "admin" ? "All" : r.perm.length}</b><span>permissions</span></div>
                    </div>
                    <div className="ui-group-modules">
                      {r.role === "admin"
                        ? <span className="ui-mod-chip"><i className="fas fa-infinity me-1" />Every module and action</span>
                        : mods.length ? mods.map((m) => <span key={m.name} className="ui-mod-chip" title={`${m.count} action(s)`}><i className={`${MODULE_ICON[m.name] || "fas fa-circle"} me-1`} />{m.name}</span>)
                          : <span className="small text-muted">No permissions yet</span>}
                    </div>
                    <div className="ui-group-foot">
                      <span className="ui-lock">
                        {locked ? <><i className="fas fa-lock" />Always full access</> : r.is_system ? <><i className="fas fa-thumbtack" />Compulsory group</> : <><i className="fas fa-pen-ruler" />Custom group</>}
                      </span>
                      <span className="d-inline-flex gap-1">
                        {can(P.edit) && !locked && <ActBtn icon="fas fa-sliders" tone="primary" title="Edit permissions" onClick={() => setEdit({ id: r.id })} />}
                        {can(P.del) && !locked && !r.is_system && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete group" onClick={() => setDel({ id: r.id })} />}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ResultBox>
      </SearchPanel>

      {edit && <GroupForm id={edit.id} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal
        show={!!del} onClose={() => setDel(null)} title="Delete group"
        message="Delete this permission group? Groups that still have users cannot be deleted."
        onConfirm={() => permissionGroupService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

/* Add (id 0) / Edit pop-up: name, role cards, status + permission matrix */
function GroupForm({ id, onClose, onSaved }) {
  const { form, setForm, set, loading, loadError } = useRecord(id, permissionGroupService.get,
    (d) => ({ name: d.name || "", role: d.role, status: d.status || "Active", perm: (d.perm || []).map(Number), is_system: d.is_system }), EMPTY);
  const [perms, setPerms] = useState([]);       // user_permission_list rows { id, name, action }
  const [permsLoading, setPermsLoading] = useState(true);
  const [permsError, setPermsError] = useState("");

  useEffect(() => {
    let alive = true;
    permissionGroupService.permissions()
      .then((r) => { if (alive) setPerms(r.data || []); })
      .catch((e) => { if (alive) setPermsError(e.message); })
      .finally(() => { if (alive) setPermsLoading(false); });
    return () => { alive = false; };
  }, []);

  /* grouped by permission name, in API order (id ASC = module order) */
  const grouped = useMemo(() => {
    const out = [];
    const idx = {};
    perms.forEach((p) => {
      if (idx[p.name] === undefined) { idx[p.name] = out.length; out.push({ name: p.name, rows: [] }); }
      out[idx[p.name]].rows.push(p);
    });
    return out;
  }, [perms]);

  const toggleAll = (rows, on) => setForm((f) => {
    const ids = rows.map((r) => r.id);
    return { ...f, perm: on ? [...new Set([...f.perm, ...ids])] : f.perm.filter((x) => !ids.includes(x)) };
  });
  const toggle = (pid) => setForm((f) => ({ ...f, perm: f.perm.includes(pid) ? f.perm.filter((x) => x !== pid) : [...f.perm, pid] }));
  const allOn = perms.length > 0 && perms.every((p) => form.perm.includes(p.id));

  return (
    <FormModal show onClose={onClose} title={id > 0 ? "Edit permission group" : "New permission group"} dialogClass="modal-dialog-large-size modal-fullscreen-md-down" formClass="p-1 row g-3"
      loading={loading || permsLoading} loadError={loadError || permsError} submitLabel="Save group"
      onSubmit={() => permissionGroupService.save(id, { name: form.name, role: form.role, status: form.status, perm: form.perm })} onSuccess={onSaved}>
      <div className="col-md-8 col-12">
        <div className="ui-section-label">Group name</div>
        <input type="text" name="name" placeholder="e.g. Senior Instructor" className="form-control" required maxLength={256} disabled={form.is_system} value={form.name} onChange={set("name")} />
      </div>
      <div className="col-md-4 col-12">
        <div className="ui-section-label">Status</div>
        <div className="ui-seg w-100">
          {["Active", "Inactive"].map((s) => (
            <button key={s} type="button" className={`flex-grow-1 justify-content-center ${form.status === s ? "on" : ""}`} disabled={form.is_system}
              onClick={() => setForm((f) => ({ ...f, status: s }))}><i className={s === "Active" ? "fas fa-circle-check" : "fas fa-circle-pause"} />{s}</button>
          ))}
        </div>
      </div>
      <div className="col-12">
        <div className="ui-section-label">Role - decides the page folder, dashboard and which rows members see</div>
        <div className="ui-role-pick">
          {PICK_ROLES.map((r) => (
            <button key={r} type="button" className={`ui-role-opt ui-role-${r}${form.role === r ? " on" : ""}`} disabled={form.is_system}
              onClick={() => setForm((f) => ({ ...f, role: r }))}>
              <i className={ROLE_ICON[r]} />{ROLE_LABEL[r]}
              <div className="fw-normal text-muted" style={{ fontSize: ".7rem" }}>{ROLE_HINT[r]}</div>
            </button>
          ))}
        </div>
        {form.is_system && <div className="small text-muted mt-2"><i className="fas fa-thumbtack me-1" />Compulsory group: name, role and status are fixed. Switch permissions on or off below.</div>}
      </div>
      <div className="col-12">
        <div className="d-flex align-items-center mb-2">
          <div className="ui-section-label mb-0">Permissions <span className="text-muted">({form.perm.length} on)</span></div>
          <button type="button" className="ui-perm-all" onClick={() => toggleAll(perms, !allOn)}>{allOn ? "Clear all" : "Allow everything"}</button>
        </div>
        <div className="ui-perm-matrix">
          {grouped.map((g) => {
            const on = g.rows.filter((r) => form.perm.includes(r.id)).length;
            return (
              <div className="ui-perm-row" key={g.name}>
                <div className="ui-perm-mod">
                  <span className={`ui-icon-tile tone-${toneOf(g.name)}`}><i className={MODULE_ICON[g.name] || "fas fa-circle"} /></span>
                  <div>{g.name}<small>{on} of {g.rows.length} allowed</small></div>
                </div>
                <div className="ui-perm-acts">
                  {g.rows.map((r) => {
                    const active = form.perm.includes(r.id);
                    return (
                      <button key={r.id} type="button" className={`ui-perm-toggle${active ? " on" : ""}`} aria-pressed={active} onClick={() => toggle(r.id)}>
                        <i className={active ? "fas fa-check" : ACTION_ICON[r.action] || "fas fa-circle"} />{r.action}
                      </button>
                    );
                  })}
                  <button type="button" className="ui-perm-all" onClick={() => toggleAll(g.rows, on < g.rows.length)}>{on < g.rows.length ? "All" : "None"}</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </FormModal>
  );
}
