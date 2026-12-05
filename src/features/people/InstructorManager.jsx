/* =============================================================================
 * FILE    : src/features/people/InstructorManager.jsx
 * PURPOSE : Instructors page (admin / tenant): add / edit / delete instructors.
 *           One form creates the login account, the instructor profile
 *           (employee code, qualification, specialization, experience, bio) and
 *           assigns the courses he / she teaches.
 * PERMS   : 181 View, 182 Add, 183 Edit, 184 Delete
 * ========================================================================== */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useListQuery } from "../../hooks/useListQuery.js";
import { useRecord } from "../../hooks/useRecord.js";
import { instructorService } from "../../services/peopleService.js";
import { PERM, canViewProfile } from "../../utils/permissions.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../components/modals/FormModal.jsx";
import { TitleCell, Count, Actions, ActBtn, Stats } from "../../components/common/Cells.jsx";
import { STATUS_FILTER, Badge, useCourseOptions } from "../lms/shared.jsx";
import { Section, AccountFields, TodayIso } from "./common.jsx";

const T = PERM.INSTRUCTOR;
const sum = (rows, k) => rows.reduce((t, r) => t + Number(r[k] || 0), 0);

export default function InstructorManager({ columnsKey = "instructors" }) {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const courseFilter = useCourseOptions(false, true);
  const q = useListQuery(instructorService.list, { search: "", course_id: "", status: "Active", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);

  useEffect(() => {
    const editId = Number(searchParams.get("edit"));
    if (editId > 0 && can(T.edit)) {
      setEdit({ id: editId });
      searchParams.delete("edit");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, can]);

  const columns = [
    { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
    { key: "name", label: "Instructor", text: (r) => `${r.name} ${r.email}`, sortValue: (r) => r.name,
      render: (r) => <TitleCell avatar name={r.name} title={r.name} sub={r.email} /> },
    { key: "employee_code", label: "Code", tdClass: "text-nowrap", text: (r) => r.employee_code || "",
      render: (r) => (r.employee_code ? <span className="ui-code">{r.employee_code}</span> : <span className="text-muted small">--</span>) },
    { key: "expertise", label: "Expertise", text: (r) => `${r.specialization || ""} ${r.qualification || ""}`,
      render: (r) => <><div className="small fw-semibold text-truncate" style={{ maxWidth: 220 }}>{r.specialization || "--"}</div>
        <div className="ui-title-cell-sub">{[r.qualification, r.experience_years !== null && r.experience_years !== undefined ? `${Number(r.experience_years)} yrs exp.` : ""].filter(Boolean).join(" · ")}</div></> },
    { key: "courses", label: "Courses", text: (r) => r.courses || "",
      render: (r) => (r.courses
        ? <div className="d-flex flex-wrap gap-1">{r.courses.split(", ").map((c) => <span key={c} className="ui-code">{c}</span>)}</div>
        : <span className="badge-status warn">No course</span>) },
    { key: "batch_count", label: "Batches", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.batch_count), render: (r) => <Count icon="fas fa-layer-group" value={r.batch_count} /> },
    { key: "students", label: "Students", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.students), render: (r) => <Count icon="fas fa-user-graduate" value={r.students} /> },
    { key: "upcoming_classes", label: "Upcoming", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.upcoming_classes), render: (r) => <Count icon="fas fa-video" value={r.upcoming_classes} /> },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {canViewProfile(user, "instructor", r.id) && <ActBtn icon="fas fa-id-card" tone="violet" title="Profile" onClick={() => navigate(`/profile/${r.id}`)} />}
          {can(T.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(T.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id, name: r.name })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <Stats items={[
        { icon: "fas fa-chalkboard-user", label: "Instructors", value: q.pagination?.total ?? "--", tone: "blue" },
        { icon: "fas fa-book-open", label: "Courses taught", value: sum(q.rows, "course_count"), tone: "violet" },
        { icon: "fas fa-user-graduate", label: "Students taught", value: sum(q.rows, "students"), tone: "teal" },
        { icon: "fas fa-triangle-exclamation", label: "Without a course", value: q.rows.filter((r) => !Number(r.course_count)).length, tone: "orange" },
      ]} />
      <SearchPanel
        formId={8101}
        filters={(
          <>
            <FilterField label="Search">
              <SearchInput placeholder="Name, email, code, specialization.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} liveSearch={false} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Instructor" onAdd={can(T.add) ? () => setEdit({ id: 0 }) : null} onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Instructors" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <InstructorForm id={edit.id} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Instructor"
        message={`Delete ${del?.name}? Their login is closed and their courses / batches are left without an instructor.`}
        onConfirm={() => instructorService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

const EMPTY = {
  name: "", email: "", pass: "", phone: "", address: "", jdate: "", status: "Active", permid: "",
  employee_code: "", qualification: "", specialization: "", experience_years: "", bio: "", course_ids: [],
};

function InstructorForm({ id, onClose, onSaved }) {
  const courses = useCourseOptions(false);
  const { form, setForm, set, loading, loadError } = useRecord(id, instructorService.get, (d) => ({
    ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? EMPTY[k]])), pass: "",
    jdate: d.jdate ? String(d.jdate).slice(0, 10) : "", experience_years: d.experience_years ?? "",
    course_ids: (d.course_ids || []).map(Number),
  }), { ...EMPTY, jdate: TodayIso() });

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Instructor`} dialogClass="modal-xl modal-fullscreen-md-down"
      loading={loading} loadError={loadError} onSubmit={() => instructorService.save(id, form)} onSuccess={onSaved}>
      <Section icon="fas fa-chalkboard-user">Instructor</Section>
      <FormField label="Full name" required className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" required maxLength={64} value={form.name} onChange={set("name")} />
      </FormField>
      <FormField label="Employee code" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control text-uppercase" maxLength={32} placeholder="e.g. EMP-102" value={form.employee_code} onChange={set("employee_code")} />
      </FormField>
      <FormField label="Phone" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input className="form-control" maxLength={32} value={form.phone} onChange={set("phone")} />
      </FormField>
      <FormField label="Joined" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="date" className="form-control" value={form.jdate} onChange={set("jdate")} />
      </FormField>
      <FormField label="Experience" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="number" className="form-control" min={0} max={80} step="0.5" value={form.experience_years} onChange={set("experience_years")} />
        <span className="input-group-text">years</span>
      </FormField>
      <FormField label="Address" labelClass="w-100p">
        <input className="form-control" maxLength={256} value={form.address} onChange={set("address")} />
      </FormField>

      <Section icon="fas fa-graduation-cap">Expertise</Section>
      <FormField label="Qualification" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={120} placeholder="e.g. M.Sc. Mathematics, B.Ed" value={form.qualification} onChange={set("qualification")} />
      </FormField>
      <FormField label="Specialization" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={160} placeholder="e.g. Algebra, Web development" value={form.specialization} onChange={set("specialization")} />
      </FormField>
      <FormField label="Courses" labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" multiple title="-- No course yet --" value={form.course_ids} options={courses}
          onChange={(v) => setForm((f) => ({ ...f, course_ids: (v || []).map(Number) }))} />
      </FormField>
      <div className="col-12 small text-muted mb-1"><i className="fas fa-circle-info me-1" />The instructor becomes the main instructor of the chosen courses (replacing the current one). Batch instructors are set under Batches.</div>
      <div className="col-12 mb-2">
        <label className="small mb-1">Short bio</label>
        <textarea className="form-control form-control-sm" rows={2} maxLength={3000} value={form.bio} onChange={set("bio")} />
      </div>

      <AccountFields id={id} form={form} set={set} setForm={setForm} service={instructorService} />
    </FormModal>
  );
}
