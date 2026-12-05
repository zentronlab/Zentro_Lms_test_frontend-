/* =============================================================================
 * FILE    : src/features/lms/manage/BatchManager.jsx
 * PURPOSE : Staff view of batches (admin / tenant / instructor pages): a course
 *           split into batches, each with its own students (enrolled in the
 *           course) and an optional batch instructor. Live classes and exams can
 *           then be scheduled for chosen batches.
 *   <BatchManager pickInstructor />   admin / tenant choose the batch instructor
 * PERMS   : 161 View, 162 Add, 163 Edit (+ members), 164 Delete
 * ========================================================================== */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useListQuery } from "../../../hooks/useListQuery.js";
import { useRecord } from "../../../hooks/useRecord.js";
import { batchService, courseService } from "../../../services/lmsService.js";
import { PERM, canViewProfile } from "../../../utils/permissions.js";
import { dmy } from "../../../utils/format.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox, TableSkeleton, ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import Modal from "../../../components/modals/Modal.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../../components/modals/FormModal.jsx";
import { STATUS_FILTER, STATUS_LIST, Badge, useCourseOptions, useLoad } from "../shared.jsx";
import { TitleCell, Progress, Actions, ActBtn, Stats } from "../../../components/common/Cells.jsx";

const B = PERM.BATCH;
const EMPTY = { course_id: "", name: "", instructor_id: "", start_date: "", end_date: "", capacity: "", notes: "", status: "Active" };

export default function BatchManager({ pickInstructor = false, columnsKey = "batches" }) {
  const { user, can } = useAuth();
  const courseFilter = useCourseOptions(false, true);
  const manageCourses = useCourseOptions(true);
  const q = useListQuery(batchService.list, { search: "", course_id: "", status: "Active", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [instructors] = useLoad(() => (pickInstructor ? courseService.instructors() : Promise.resolve({ data: [] })), [pickInstructor]);
  const instructorOptions = useMemo(() => instructors.map((i) => ({ value: i.id, label: i.name })), [instructors]);
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [members, setMembers] = useState(null);

  const columns = [
    { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
    { key: "name", label: "Batch", text: (r) => `${r.name} ${r.course_code}`, sortValue: (r) => r.name,
      render: (r) => <TitleCell icon="fas fa-layer-group" name={r.name} title={r.name} sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
    { key: "instructor", label: "Batch instructor", text: (r) => r.instructor || "",
      render: (r) => (r.instructor
        ? <TitleCell avatar name={r.instructor}
            title={canViewProfile(user, "instructor", r.instructor_id) ? <Link to={`/profile/${r.instructor_id}`} className="text-decoration-none">{r.instructor}</Link> : r.instructor}
            sub="Batch instructor" />
        : <span className="text-muted small">Course instructor</span>) },
    { key: "dates", label: "Duration", tdClass: "text-nowrap", text: (r) => `${dmy(r.start_date)} - ${dmy(r.end_date)}`,
      render: (r) => (r.start_date ? <><div className="fw-semibold small">{dmy(r.start_date)}</div><div className="ui-title-cell-sub">to {dmy(r.end_date) || "open"}</div></> : <span className="text-muted small">Not set</span>) },
    { key: "students", label: "Students", thClass: "text-center", tdClass: "text-center", text: (r) => `${r.students}${r.capacity ? `/${r.capacity}` : ""}`,
      render: (r) => (r.capacity
        ? <Progress value={(100 * Number(r.students)) / Number(r.capacity)} label={`${r.students}/${r.capacity}`} />
        : <span className="fw-bold">{r.students}</span>) },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {(can(B.view) || can(B.edit)) && <ActBtn icon="fas fa-user-plus" tone="violet" title="Students" onClick={() => setMembers(r)} />}
          {can(B.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(B.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  const total = q.rows.reduce((t, r) => t + Number(r.students || 0), 0);
  return (
    <>
      <Stats items={[
        { icon: "fas fa-layer-group", label: "Batches", value: q.pagination?.total ?? "--", tone: "violet" },
        { icon: "fas fa-user-graduate", label: "Students in batches", value: total, tone: "teal" },
        { icon: "fas fa-chalkboard-user", label: "With own instructor", value: q.rows.filter((r) => r.instructor_id).length, tone: "blue" },
      ]} />
      <SearchPanel
        formId={7001}
        filters={(
          <>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} liveSearch={false} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Search">
              <SearchInput placeholder="Batch or course.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Batch" onAdd={can(B.add) && manageCourses.length ? () => setEdit({ id: 0, course_id: q.filters.course_id }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Batches" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <BatchForm id={edit.id} courseId={edit.course_id} courses={manageCourses} instructors={pickInstructor ? instructorOptions : null}
        onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      {members && <MembersModal batch={members} canEdit={can(B.edit)} onClose={() => setMembers(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Batch"
        message="Delete this batch? Classes and exams meant only for it will no longer reach its students."
        onConfirm={() => batchService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

function BatchForm({ id, courseId, courses, instructors, onClose, onSaved }) {
  const { form, set, loading, loadError } = useRecord(id, batchService.get, (d) => ({
    course_id: d.course_id, name: d.name || "", instructor_id: d.instructor_id || "", start_date: d.start_date || "", end_date: d.end_date || "",
    capacity: d.capacity ?? "", notes: d.notes || "", status: d.status,
  }), { ...EMPTY, course_id: courseId || "" });

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Batch`} dialogClass="modal-lg modal-fullscreen-sm-down"
      loading={loading} loadError={loadError} onSubmit={() => batchService.save(id, form)} onSuccess={onSaved}>
      <FormField label="Course" required labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" required value={form.course_id} options={courses} onChange={set("course_id")} disabled={id > 0} />
      </FormField>
      <FormField label="Batch name" required labelClass="w-100p">
        <input className="form-control" required maxLength={80} placeholder="e.g. Morning batch, Weekend batch, Group A" value={form.name} onChange={set("name")} />
      </FormField>
      {instructors && (
        <FormField label="Instructor" labelClass="w-100p">
          <SelectPicker className="form-select form-select-sm" value={form.instructor_id}
            options={[{ value: "", label: "-- Course instructor --" }, ...instructors]} onChange={set("instructor_id")} />
        </FormField>
      )}
      <FormField label="Starts" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input type="date" className="form-control" value={form.start_date} onChange={set("start_date")} />
      </FormField>
      <FormField label="Ends" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <input type="date" className="form-control" value={form.end_date} onChange={set("end_date")} />
      </FormField>
      <FormField label="Capacity" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input type="number" className="form-control" min={1} placeholder="no limit" value={form.capacity} onChange={set("capacity")} />
      </FormField>
      <FormField label="Status" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={STATUS_LIST} liveSearch={false} onChange={set("status")} />
      </FormField>
      <div className="col-12 mb-2">
        <label className="small mb-1">Notes</label>
        <textarea className="form-control form-control-sm" rows={2} maxLength={2000} value={form.notes} onChange={set("notes")} />
      </div>
      {id === 0 && <div className="col-12 small text-muted mb-2"><i className="fas fa-circle-info me-1" />After saving, add students with the <i className="fas fa-user-plus" /> button.</div>}
    </FormModal>
  );
}

/* every active student of the course with a tick for "in this batch" */
function MembersModal({ batch, canEdit, onClose, onSaved }) {
  const { user } = useAuth();
  const [rows, loading, error] = useLoad(() => batchService.students(batch.id), [batch.id]);
  const [picked, setPicked] = useState(null);
  const [search, setSearch] = useState("");
  const [state, setState] = useState({ saving: false, msg: null });
  const ids = picked ?? rows.filter((r) => r.in_batch).map((r) => Number(r.id));
  const shown = rows.filter((r) => !search || `${r.name} ${r.email}`.toLowerCase().includes(search.toLowerCase()));
  const toggle = (id) => setPicked(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const full = batch.capacity && ids.length > Number(batch.capacity);

  const save = async () => {
    setState({ saving: true, msg: null });
    try {
      const r = await batchService.saveStudents(batch.id, ids);
      setState({ saving: false, msg: { ok: true, text: r.message } });
      onSaved();
    } catch (e) { setState({ saving: false, msg: { ok: false, text: e.message } }); }
  };

  return (
    <Modal show onClose={onClose} title={`${batch.name} - Students`} dialogClass="modal-lg modal-fullscreen-sm-down">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <span className="ui-code">{batch.course_code}</span><span className="small text-muted">{batch.course}</span>
        <span className={`ms-auto small fw-semibold ${full ? "text-danger" : ""}`}>{ids.length}{batch.capacity ? ` / ${batch.capacity}` : ""} selected</span>
      </div>
      {loading ? <TableSkeleton rows={5} /> : error ? <ErrorCard message={error} /> : !rows.length ? (
        <div className="ui-empty py-4 text-center text-muted">No students are enrolled in this course yet - enroll them under Courses first.</div>
      ) : (
        <>
          <div className="d-flex gap-2 mb-2">
            <input className="form-control form-control-sm" placeholder="Search students.." value={search} onChange={(e) => setSearch(e.target.value)} />
            {canEdit && <>
              <button type="button" className="btn btn-sm btn-outline-primary text-nowrap" onClick={() => setPicked([...new Set([...ids, ...shown.map((r) => Number(r.id))])])}>Select shown</button>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setPicked([])}>Clear</button>
            </>}
          </div>
          <div className="ui-check-list" style={{ maxHeight: 360 }}>
            {shown.map((r) => {
              const on = ids.includes(Number(r.id));
              return (
                <label key={r.id} className={`ui-check-row${on ? " on" : ""}`}>
                  <input type="checkbox" className="form-check-input m-0" checked={on} disabled={!canEdit} onChange={() => toggle(Number(r.id))} />
                  <div className="min-w-0">
                    <div className="fw-semibold small">{r.name}</div>
                    <div className="text-muted" style={{ fontSize: ".72rem" }}>{r.email}</div>
                  </div>
                  {r.other_batches && <span className="ui-aud-chip batches ms-auto" title="Also in"><i className="fas fa-layer-group" />{r.other_batches}</span>}
                  {canViewProfile(user, "student", r.id) && (
                    <Link to={`/profile/${r.id}`} className={`btn btn-sm btn-link p-0 ${r.other_batches ? "ms-2" : "ms-auto"}`} title="View profile" onClick={(e) => { e.stopPropagation(); onClose(); }}>
                      <i className="fas fa-id-card" />
                    </Link>
                  )}
                </label>
              );
            })}
          </div>
        </>
      )}
      {state.msg && <div className={`alert ${state.msg.ok ? "alert-success" : "alert-danger"} py-2 mt-2 mb-0`}>{state.msg.text}</div>}
      <div className="text-center pt-3">
        {canEdit && rows.length > 0 && (
          <button type="button" className="btn btn-sm btn-success me-2 w-140p" disabled={state.saving || full} onClick={save}>
            {state.saving ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-check" />} Save
          </button>
        )}
        <button type="button" className="btn btn-sm btn-secondary w-140p" onClick={onClose}><i className="fas fa-times" /> Close</button>
      </div>
    </Modal>
  );
}
