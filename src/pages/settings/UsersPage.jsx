/* =============================================================================
 * FILE    : src/pages/settings/UsersPage.jsx   (route /settings/users)
 * ROUTES  : /admin/users, /tenant/users (same page in both role folders)
 * PURPOSE : Settings -> Users (list / add / edit / delete login users).
 *           The permission group decides the user's ROLE (Main Admin / Tenant /
 *           Instructor / Student / Parent) and so the user's page folder.
 *           Parent users: pick the students (children) they follow.
 *           Port of appsrc/settings/user.controller.js (search form id 2).
 * API     : GET/POST/PUT/DELETE /api/settings/users,
 *           GET /api/settings/permission-groups/options (filter + form dropdown)
 * PERMS   : 1 View, 2 Add, 3 Edit, 4 Delete (buttons hidden without them)
 * RULES   : user id 1 (Main Admin): no delete button; permission group (Main Admin),
 *           status (Active) and resign date are locked in the form (server enforces too)
 * VALIDATION
 *   client : "required" on name, username, joining date, permission group;
 *            password required only when adding (edit: blank keeps the current one)
 *   server : same + lengths, valid dates, unique username
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useListQuery } from "../../hooks/useListQuery.js";
import { useRecord } from "../../hooks/useRecord.js";
import { userService, permissionGroupService } from "../../services/settingsService.js";
import { courseService } from "../../services/lmsService.js";
import { PERM, ROLE_LABEL, canViewProfile } from "../../utils/permissions.js";
import { dmy } from "../../utils/format.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../components/modals/FormModal.jsx";
import { TitleCell, RoleChip, Actions, ActBtn, ROLE_ICON } from "../../components/common/Cells.jsx";
import { PageHead, Badge } from "../../features/lms/shared.jsx";

const P = PERM.USERS;
const MAIN_ADMIN_ID = 1;
const STATUS_FILTER = [{ value: "", label: "-- ALL --" }, { value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
const STATUS_LIST = [{ value: "Active", label: "Active" }, { value: "Inactive", label: "Inactive" }];
const EMPTY = { name: "", address: "", email: "", pass: "", phone: "", perm: "", jdate: "", rdate: "", status: "Active", student_ids: [] };
const ROLE_TABS = [{ value: "", label: "All", icon: "fas fa-users" }, ...Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label, icon: ROLE_ICON[value] }))];
const todayIso = () => new Date().toISOString().slice(0, 10);
const isoDate = (v) => (v ? String(v).slice(0, 10) : "");

export default function UsersPage() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = useListQuery(userService.list, { search: "", role: "", user_permission_group_id: [], status: "Active", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [groups, setGroups] = useState([]);    // [{ id, name, status }] for the filter + form
  const [edit, setEdit] = useState(null);      // { id } while the add / edit pop-up is open
  const [del, setDel] = useState(null);        // { id } while the delete pop-up is open

  useEffect(() => {
    const editId = Number(searchParams.get("edit"));
    if (editId > 0 && can(P.edit)) {
      setEdit({ id: editId });
      searchParams.delete("edit");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, can]);

  useEffect(() => {
    let alive = true;
    permissionGroupService.options().then((r) => { if (alive) setGroups(r.data || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const groupOptions = useMemo(() => groups.map((g) => ({ value: g.id, label: `${g.name} (${ROLE_LABEL[g.role] || g.role})`, role: g.role })), [groups]);

  const columns = [
    { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
    { key: "name", label: "User", text: (r) => `${r.name} ${r.email}`, sortValue: (r) => r.name,
      render: (r) => <TitleCell avatar name={r.name} sub={r.email} /> },
    { key: "role", label: "Role", text: (r) => `${ROLE_LABEL[r.role] || r.role} ${r.perm}`,
      render: (r) => <><RoleChip role={r.role} />{r.perm && r.perm !== ROLE_LABEL[r.role] && <div className="ui-title-cell-sub mt-1">{r.perm}</div>}</> },
    { key: "phone", label: "Contact", text: (r) => `${r.phone || ""} ${r.address || ""}`,
      render: (r) => (r.phone || r.address
        ? <><div className="small">{r.phone ? <><i className="fas fa-phone me-1 text-muted" />{r.phone}</> : ""}</div>{r.address && <div className="ui-title-cell-sub text-truncate" style={{ maxWidth: 200 }}><i className="fas fa-location-dot me-1" />{r.address}</div>}</>
        : <span className="text-muted small">--</span>) },
    { key: "linked", label: "Children / Parents", text: (r) => r.linked || "",
      render: (r) => (r.linked ? <span className="ui-count"><i className={r.role === "parent" ? "fas fa-child" : "fas fa-people-roof"} />{r.linked}</span> : <span className="text-muted small">--</span>) },
    { key: "jdate", label: "Joined", tdClass: "text-nowrap", sortValue: (r) => r.jdate || "", text: (r) => dmy(r.jdate),
      render: (r) => <><div className="small fw-semibold">{dmy(r.jdate)}</div>{r.rdate && <div className="ui-title-cell-sub text-danger">left {dmy(r.rdate)}</div>}</> },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {canViewProfile(user, r.role, r.id) && <ActBtn icon="fas fa-id-card" tone="violet" title="Profile" onClick={() => navigate(`/profile/${r.id}`)} />}
          {can(P.edit) && (user?.role === "admin" || r.role !== "admin") && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(P.del) && Number(r.id) !== MAIN_ADMIN_ID && (user?.role === "admin" || r.role !== "admin") && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <PageHead title="Users" subtitle="Everyone who can sign in, by role" />
      <div className="ui-seg mb-3 flex-wrap">
        {ROLE_TABS.map((t) => (
          <button key={t.value} type="button" className={q.filters.role === t.value ? "on" : ""} onClick={() => q.setFilter("role", t.value)}>
            <i className={t.icon} />{t.label}
          </button>
        ))}
      </div>
      <SearchPanel
        formId={2}
        filters={(
          <>
            <FilterField label="Search">
              <SearchInput placeholder="Name, username, phone.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Permission group">
              <SelectPicker name="user_permission_group_id" multiple title="-- All --" className="form-select form-select-sm"
                value={q.filters.user_permission_group_id} options={groupOptions}
                onChange={(v) => q.setFilter("user_permission_group_id", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker name="status" className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Per page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons
              addLabel="Add User" onAdd={can(P.add) ? () => setEdit({ id: 0 }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable
            title={q.filters.role ? `${ROLE_LABEL[q.filters.role]} users` : "All users"}
            rows={q.rows} columns={columns} pagination={q.pagination}
            onPage={(p) => q.search(p)} download columnsKey="lms_users" />
        </ResultBox>
      </SearchPanel>

      {edit && <UserForm id={edit.id} groupOptions={groupOptions} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal
        show={!!del} onClose={() => setDel(null)} title="Delete user"
        message="Delete this user? They will no longer be able to sign in."
        onConfirm={() => userService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

/* Add (id 0) / Edit pop-up ("Update User" for both, like the original) */
function UserForm({ id, groupOptions, onClose, onSaved }) {
  const isMainAdmin = Number(id) === MAIN_ADMIN_ID;
  const isNew = !(Number(id) > 0);
  const { form, set, loading, loadError } = useRecord(id, userService.get,
    (d) => ({
      name: d.name || "", address: d.address || "", email: d.email || "", pass: "", phone: d.phone || "",
      perm: d.permid ?? "", jdate: isoDate(d.jdate), rdate: isoDate(d.rdate), status: d.status || "Active", student_ids: d.student_ids || [],
    }), { ...EMPTY, jdate: todayIso() });
  const [students, setStudents] = useState([]);
  useEffect(() => {
    courseService.allStudents().then((r) => setStudents((r.data || []).map((x) => ({ value: x.id, label: `${x.name} (${x.email})` })))).catch(() => {});
  }, []);
  const role = groupOptions.find((g) => String(g.value) === String(form.perm))?.role;

  // main admin: group is fixed to "Main Admin" (the original listed only that option)
  const permOptions = isMainAdmin ? [{ value: 1, label: "Main Admin" }] : groupOptions;
  const permValue = isMainAdmin ? 1 : form.perm;
  // resign date: hidden when adding and for the main admin
  const rdateHidden = isNew || isMainAdmin;

  const submit = () => userService.save(id, {
    ...form,
    perm: permValue,
    status: isMainAdmin ? "Active" : form.status,
    rdate: rdateHidden ? "" : form.rdate,
    student_ids: role === "parent" ? form.student_ids : [],
  });

  return (
    <FormModal show onClose={onClose} title={isNew ? "Add User" : "Edit User"} dialogClass="modal-lg modal-fullscreen-sm-down" formClass="p-1"
      loading={loading} loadError={loadError} submitLabel="Update" onSubmit={submit} onSuccess={onSaved}>
      <FormField label="Name" required labelClass="w-140p">
        <input type="text" name="name" placeholder="Enter details.." className="form-control" required maxLength={64} value={form.name} onChange={set("name")} />
      </FormField>
      <FormField label="Address" labelClass="w-140p">
        <input type="text" name="address" placeholder="Enter details.." className="form-control" maxLength={256} value={form.address} onChange={set("address")} />
      </FormField>
      <FormField label="Username" required labelClass="w-140p">
        <input type="text" name="email" placeholder="Enter details.." className="form-control" required maxLength={256} autoComplete="off" value={form.email} onChange={set("email")} />
      </FormField>
      <FormField label="Password" required={isNew} labelClass="w-140p">
        <input type="text" name="pass" className="form-control" autoComplete="new-password" required={isNew}
          placeholder={isNew ? "Enter details.." : "Leave blank to keep current password"}
          value={form.pass} onChange={set("pass")} />
      </FormField>
      <FormField label="Phone" labelClass="w-140p">
        <input type="text" name="phone" placeholder="Enter details.." className="form-control" maxLength={32} value={form.phone} onChange={set("phone")} />
      </FormField>
      <FormField label="Joined On" required labelClass="w-140p">
        <input type="date" name="jdate" placeholder="Enter details.." className="form-control" required value={form.jdate} onChange={set("jdate")} />
      </FormField>
      <FormField label="Resigned On" labelClass="w-140p" className={`col-12 mb-2${rdateHidden ? " d-none" : ""}`}>
        <input type="date" name="rdate" placeholder="Enter details.." className="form-control" value={form.rdate} onChange={set("rdate")} />
      </FormField>
      <FormField label="Permission Group" required labelClass="w-140p">
        <SelectPicker name="perm" className="form-select form-select-sm" required disabled={isMainAdmin}
          value={permValue} options={permOptions} onChange={set("perm")} />
      </FormField>
      {role === "parent" && (
        <FormField label="Children" labelClass="w-140p">
          <SelectPicker name="student_ids" multiple title="-- Select the students this parent follows --" className="form-select form-select-sm"
            value={form.student_ids} options={students} onChange={set("student_ids")} />
        </FormField>
      )}
      <FormField label="Status" required labelClass="w-140p">
        <SelectPicker name="status" className="form-select form-select-sm" required disabled={isMainAdmin}
          value={isMainAdmin ? "Active" : form.status} options={STATUS_LIST} onChange={set("status")} />
      </FormField>
    </FormModal>
  );
}
