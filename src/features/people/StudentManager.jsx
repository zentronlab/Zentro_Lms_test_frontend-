/* =============================================================================
 * FILE    : src/features/people/StudentManager.jsx
 * PURPOSE : Students page (admin / tenant: add / edit / delete; instructor: view
 *           the students of his / her courses). One form creates the login
 *           account, the student profile (admission no., DOB, gender, guardian),
 *           the course enrollments and the batches.
 * PERMS   : 171 View, 172 Add, 173 Edit, 174 Delete
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useListQuery } from "../../hooks/useListQuery.js";
import { useRecord } from "../../hooks/useRecord.js";
import { studentService } from "../../services/peopleService.js";
import { batchService } from "../../services/lmsService.js";
import { PERM, canViewProfile } from "../../utils/permissions.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../components/modals/FormModal.jsx";
import { TitleCell, Actions, ActBtn, Stats } from "../../components/common/Cells.jsx";
import { STATUS_FILTER, Badge, opts, useCourseOptions, useLoad } from "../lms/shared.jsx";
import { Section, AccountFields, ageOf, TodayIso } from "./common.jsx";

const S = PERM.STUDENT;
const GENDERS = ["Male", "Female", "Other"];
const RELATIONS = ["Father", "Mother", "Guardian", "Brother", "Sister", "Other"];

export default function StudentManager({ columnsKey = "students" }) {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const courseFilter = useCourseOptions(false, true);
  const q = useListQuery(studentService.list, { search: "", course_id: "", gender: "", status: "Active", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);

  useEffect(() => {
    const editId = Number(searchParams.get("edit"));
    if (editId > 0 && can(S.edit)) {
      setEdit({ id: editId });
      searchParams.delete("edit");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, can]);

  const columns = [
    { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
    { key: "name", label: "Student", text: (r) => `${r.name} ${r.email}`, sortValue: (r) => r.name,
      render: (r) => <TitleCell avatar name={r.name} title={r.name} sub={r.email} /> },
    { key: "admission_no", label: "Admission", tdClass: "text-nowrap", text: (r) => r.admission_no || "",
      render: (r) => (r.admission_no ? <span className="ui-code">{r.admission_no}</span> : <span className="text-muted small">--</span>) },
    { key: "personal", label: "Gender / Age", text: (r) => `${r.gender || ""} ${ageOf(r.dob) ?? ""}`,
      render: (r) => <><div className="small fw-semibold">{r.gender || "--"}</div><div className="ui-title-cell-sub">{r.dob ? `${ageOf(r.dob)} yrs` : ""}</div></> },
    { key: "guardian", label: "Guardian", text: (r) => `${r.guardian_name || ""} ${r.guardian_phone || ""}`,
      render: (r) => (r.guardian_name
        ? <><div className="small fw-semibold">{r.guardian_name} <span className="text-muted fw-normal">{r.guardian_relation && `(${r.guardian_relation})`}</span></div>
          <div className="ui-title-cell-sub">{r.guardian_phone}</div></>
        : <span className="text-muted small">--</span>) },
    { key: "courses", label: "Courses / Batches", text: (r) => `${r.courses || ""} ${r.batches || ""}`,
      render: (r) => (
        <div className="d-flex flex-wrap gap-1">
          {(r.courses || "").split(", ").filter(Boolean).map((c) => <span key={c} className="ui-code">{c}</span>)}
          {r.batches && <span className="ui-aud-chip batches" title={r.batches}><i className="fas fa-layer-group" />{r.batches}</span>}
          {!r.courses && <span className="text-muted small">not enrolled</span>}
        </div>
      ) },
    { key: "phone", label: "Phone", text: (r) => r.phone || "", render: (r) => <span className="small">{r.phone || "--"}</span> },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {canViewProfile(user, "student", r.id) && <ActBtn icon="fas fa-id-card" tone="violet" title="Profile" onClick={() => navigate(`/profile/${r.id}`)} />}
          {can(S.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(S.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id, name: r.name })} />}
        </Actions>
      ),
    },
  ];

  const rows = q.rows;
  return (
    <>
      <Stats items={[
        { icon: "fas fa-user-graduate", label: "Students", value: q.pagination?.total ?? "--", tone: "teal" },
        { icon: "fas fa-book-open", label: "Enrolled (this page)", value: rows.filter((r) => Number(r.course_count) > 0).length, tone: "blue" },
        { icon: "fas fa-layer-group", label: "In a batch (this page)", value: rows.filter((r) => r.batches).length, tone: "violet" },
        { icon: "fas fa-user-clock", label: "Not enrolled (this page)", value: rows.filter((r) => !Number(r.course_count)).length, tone: "orange" },
      ]} />
      <SearchPanel
        formId={8001}
        filters={(
          <>
            <FilterField label="Search">
              <SearchInput placeholder="Name, email, phone, admission no.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Gender">
              <SelectPicker className="form-select form-select-sm" value={q.filters.gender} options={[{ value: "", label: "-- ALL --" }, ...opts(GENDERS)]} liveSearch={false} onChange={(v) => q.setFilter("gender", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} liveSearch={false} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Student" onAdd={can(S.add) ? () => setEdit({ id: 0, course_id: q.filters.course_id }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Students" rows={rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <StudentForm id={edit.id} courseId={edit.course_id} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Student"
        message={`Delete ${del?.name}? The login is closed; attendance and results stay in the records.`}
        onConfirm={() => studentService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

const EMPTY = {
  name: "", email: "", pass: "", phone: "", address: "", jdate: "", status: "Active", permid: "",
  admission_no: "", dob: "", gender: "", guardian_name: "", guardian_relation: "", guardian_phone: "", notes: "",
  course_ids: [], batch_ids: [],
};

function StudentForm({ id, courseId, onClose, onSaved }) {
  const courses = useCourseOptions(false);
  const [allBatches] = useLoad(() => batchService.options(), []);
  const { form, setForm, set, loading, loadError } = useRecord(id, studentService.get, (d) => ({
    ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, d[k] ?? EMPTY[k]])), pass: "",
    dob: d.dob ? String(d.dob).slice(0, 10) : "", jdate: d.jdate ? String(d.jdate).slice(0, 10) : "",
    course_ids: (d.course_ids || []).map(Number), batch_ids: (d.batch_ids || []).map(Number),
  }), { ...EMPTY, jdate: TodayIso(), course_ids: courseId ? [Number(courseId)] : [] });

  // only batches of the chosen courses
  const batchOptions = useMemo(() => allBatches
    .filter((b) => form.course_ids.map(Number).includes(Number(b.course_id)))
    .map((b) => {
      const c = courses.find((x) => Number(x.value) === Number(b.course_id));
      return { value: Number(b.id), label: `${b.name} - ${c ? String(c.label).split(" - ")[0] : ""}` };
    }), [allBatches, form.course_ids, courses]);

  const setCourses = (ids) => setForm((f) => {
    const course_ids = (ids || []).map(Number);
    const keep = allBatches.filter((b) => course_ids.includes(Number(b.course_id))).map((b) => Number(b.id));
    return { ...f, course_ids, batch_ids: f.batch_ids.filter((x) => keep.includes(x)) };
  });

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Student`} dialogClass="modal-xl modal-fullscreen-md-down"
      loading={loading} loadError={loadError} onSubmit={() => studentService.save(id, form)} onSuccess={onSaved}>
      <Section icon="fas fa-user-graduate">Student</Section>
      <FormField label="Full name" required className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" required maxLength={64} value={form.name} onChange={set("name")} />
      </FormField>
      <FormField label="Admission no." className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control text-uppercase" maxLength={32} placeholder="e.g. ADM-2026-003" value={form.admission_no} onChange={set("admission_no")} />
      </FormField>
      <FormField label="Date of birth" className="col-md-4 col-12 mb-2" labelClass="w-100p">
        <input type="date" className="form-control" value={form.dob} onChange={set("dob")} />
      </FormField>
      <FormField label="Gender" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.gender} options={[{ value: "", label: "--" }, ...opts(GENDERS)]} liveSearch={false} onChange={set("gender")} />
      </FormField>
      <FormField label="Admitted" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="date" className="form-control" value={form.jdate} onChange={set("jdate")} />
      </FormField>
      <FormField label="Phone" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={32} value={form.phone} onChange={set("phone")} />
      </FormField>
      <FormField label="Address" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={256} value={form.address} onChange={set("address")} />
      </FormField>

      <Section icon="fas fa-people-roof">Guardian</Section>
      <FormField label="Name" className="col-md-5 col-12 mb-2" labelClass="w-80p">
        <input className="form-control" maxLength={64} value={form.guardian_name} onChange={set("guardian_name")} />
      </FormField>
      <FormField label="Relation" className="col-md-3 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.guardian_relation} options={[{ value: "", label: "--" }, ...opts(RELATIONS)]} liveSearch={false} onChange={set("guardian_relation")} />
      </FormField>
      <FormField label="Phone" className="col-md-4 col-12 mb-2" labelClass="w-60p">
        <input className="form-control" maxLength={32} value={form.guardian_phone} onChange={set("guardian_phone")} />
      </FormField>

      <Section icon="fas fa-book-open">Courses and batches</Section>
      <FormField label="Courses" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" multiple title="-- Not enrolled --" value={form.course_ids} options={courses} onChange={setCourses} />
      </FormField>
      <FormField label="Batches" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" multiple title={batchOptions.length ? "-- No batch --" : "-- choose a course with batches --"}
          disabled={!batchOptions.length} value={form.batch_ids} options={batchOptions} onChange={(v) => setForm((f) => ({ ...f, batch_ids: (v || []).map(Number) }))} />
      </FormField>
      {id > 0 && <div className="col-12 small text-muted mb-1"><i className="fas fa-circle-info me-1" />Removing a course unenrolls the student and takes them out of its batches.</div>}

      <AccountFields id={id} form={form} set={set} setForm={setForm} service={studentService} />

      <div className="col-12 mb-2">
        <label className="small mb-1">Notes</label>
        <textarea className="form-control form-control-sm" rows={2} maxLength={2000} value={form.notes} onChange={set("notes")} />
      </div>
    </FormModal>
  );
}
