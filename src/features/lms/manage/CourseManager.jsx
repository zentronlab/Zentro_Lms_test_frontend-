/* =============================================================================
 * FILE    : src/features/lms/manage/CourseManager.jsx
 * PURPOSE : Staff view of courses (used by admin / tenant / instructor pages):
 *           search + list + add / edit pop-up + enrolled-students pop-up.
 *   <CourseManager pickInstructor />   admin / tenant choose the instructor;
 *                                      an instructor's courses are always his own
 * PERMS   : 101 View, 102 Add, 103 Edit, 104 Delete, 105-107 Enrollment,
 *           154 Google Classroom (create / update the course there)
 * ========================================================================== */
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useListQuery } from "../../../hooks/useListQuery.js";
import { useRecord } from "../../../hooks/useRecord.js";
import { courseService } from "../../../services/lmsService.js";
import { uploadService } from "../../../services/settingsService.js";
import { PERM, canViewProfile } from "../../../utils/permissions.js";
import { dmy } from "../../../utils/format.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import Modal from "../../../components/modals/Modal.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../../components/modals/FormModal.jsx";
import { STATUS_FILTER, STATUS_LIST, Badge, resolveMediaUrl, useLoad } from "../shared.jsx";
import { TitleCell, Count, Actions, ActBtn, Stats } from "../../../components/common/Cells.jsx";
import { useProviders } from "../audience.jsx";

const P = PERM.COURSE, E = PERM.ENROLLMENT;
const sum = (rows, k) => rows.reduce((t, r) => t + Number(r[k] || 0), 0);
const EMPTY = { code: "", title: "", category: "", thumbnail_url: "", description: "", instructor_id: "", start_date: "", end_date: "", status: "Active" };

export default function CourseManager({ pickInstructor = false, columnsKey = "courses" }) {
  const { user, can } = useAuth();
  const q = useListQuery(courseService.list, { search: "", status: "Active", instructor_id: "", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [instructors] = useLoad(() => (pickInstructor ? courseService.instructors() : Promise.resolve({ data: [] })), [pickInstructor]);
  const instructorOptions = useMemo(() => instructors.map((i) => ({ value: i.id, label: i.name })), [instructors]);
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [students, setStudents] = useState(null);   // course row while the enrollment pop-up is open
  const providers = useProviders();
  const [syncing, setSyncing] = useState(0);
  const syncClassroom = async (r) => {
    setSyncing(r.id);
    try {
      const res = await courseService.classroom(r.id);
      window.alert(res.data?.created ? "Created in Google Classroom." : "Google Classroom course updated.");
      q.search();
    } catch (e) { window.alert(e.message); } finally { setSyncing(0); }
  };

  const columns = [
    { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
    { key: "title", label: "Course", text: (r) => `${r.code} ${r.title}`, sortValue: (r) => r.title,
      render: (r) => <TitleCell thumb={r.thumbnail_url} icon="fas fa-book-open" name={r.code} title={r.title} sub={<><span className="ui-code me-1">{r.code}</span>{r.category}</>} /> },
    { key: "instructor", label: "Instructor", text: (r) => r.instructor || "",
      render: (r) => (r.instructor
        ? <TitleCell avatar name={r.instructor}
            title={canViewProfile(user, "instructor", r.instructor_id) ? <Link to={`/profile/${r.instructor_id}`} className="text-decoration-none">{r.instructor}</Link> : r.instructor}
            sub="Instructor" />
        : <span className="badge-status alarm">Not assigned</span>) },
    { key: "dates", label: "Duration", tdClass: "text-nowrap", text: (r) => `${dmy(r.start_date)} - ${dmy(r.end_date)}`,
      render: (r) => (r.start_date ? <><div className="fw-semibold small">{dmy(r.start_date)}</div><div className="ui-title-cell-sub">to {dmy(r.end_date) || "open"}</div></> : <span className="text-muted small">Not set</span>) },
    { key: "students", label: "Students", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.students), render: (r) => <Count icon="fas fa-user-graduate" value={r.students} /> },
    { key: "batches", label: "Batches", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.batches ?? 0), render: (r) => <Count icon="fas fa-people-roof" value={r.batches ?? 0} /> },
    { key: "lessons", label: "Lessons", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.lessons), render: (r) => <Count icon="fas fa-layer-group" value={r.lessons} /> },
    { key: "upcoming_classes", label: "Upcoming", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.upcoming_classes), render: (r) => <Count icon="fas fa-video" value={r.upcoming_classes} /> },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {can(E.view) && <ActBtn icon="fas fa-users" tone="violet" title="Students" onClick={() => setStudents(r)} />}
          {r.gclassroom_link && <ActBtn icon="fas fa-arrow-up-right-from-square" tone="success" title="Open in Google Classroom" onClick={() => window.open(r.gclassroom_link, "_blank", "noopener")} />}
          {providers.usable("classroom") && (
            <ActBtn icon={syncing === r.id ? "fas fa-circle-notch fa-spin" : "fas fa-chalkboard"} tone="success" disabled={!!syncing}
              title={r.gclassroom_id ? "Update in Google Classroom" : "Create in Google Classroom"} onClick={() => syncClassroom(r)} />
          )}
          {can(P.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(P.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <Stats items={[
        { icon: "fas fa-book-open", label: "Courses", value: q.pagination?.total ?? "--", tone: "blue" },
        { icon: "fas fa-user-graduate", label: "Enrolled students", value: sum(q.rows, "students"), tone: "teal" },
        { icon: "fas fa-layer-group", label: "Lessons", value: sum(q.rows, "lessons"), tone: "violet" },
        { icon: "fas fa-video", label: "Upcoming classes", value: sum(q.rows, "upcoming_classes"), tone: "orange" },
      ]} />
      <SearchPanel
        formId={2001}
        filters={(
          <>
            <FilterField label="Search">
              <SearchInput placeholder="Code, title or category.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            {pickInstructor && (
              <FilterField label="Instructor">
                <SelectPicker className="form-select form-select-sm" value={q.filters.instructor_id}
                  options={[{ value: "", label: "-- All --" }, ...instructorOptions]} onChange={(v) => q.setFilter("instructor_id", v)} />
              </FilterField>
            )}
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Course" onAdd={can(P.add) ? () => setEdit({ id: 0 }) : null} onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Courses" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <CourseForm id={edit.id} pickInstructor={pickInstructor} instructorOptions={instructorOptions} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      {students && <EnrollmentModal course={students} onClose={() => { setStudents(null); q.search(); }} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Course"
        message="Delete this course? Its lessons, classes and exams will no longer be shown."
        onConfirm={() => courseService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

function CourseForm({ id, pickInstructor, instructorOptions, onClose, onSaved }) {
  const { form, setForm, set, loading, loadError } = useRecord(id, courseService.get, (d) => ({
    code: d.code || "", title: d.title || "", category: d.category || "", thumbnail_url: d.thumbnail_url || "",
    description: d.description || "", instructor_id: d.instructor_id ?? "", start_date: d.start_date || "",
    end_date: d.end_date || "", status: d.status || "Active",
  }), EMPTY);
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadErr, setUploadErr] = useState("");
  const [previewErr, setPreviewErr] = useState(false);

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadErr("Please choose an image file (JPG, PNG, GIF, or WebP).");
      return;
    }
    setUploadErr("");
    setPreviewErr(false);
    setUploadPct(0);
    setUploading(true);
    try {
      const r = await uploadService.upload(file, setUploadPct);
      setForm((f) => ({ ...f, thumbnail_url: r.data?.url || "" }));
    } catch (err) {
      setUploadErr(err.message || "Thumbnail upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const thumbPreview = !previewErr ? resolveMediaUrl(form.thumbnail_url) : "";

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Course`} dialogClass="modal-lg modal-fullscreen-sm-down"
      loading={loading} loadError={loadError} onSubmit={() => courseService.save(id, form)} onSuccess={onSaved}>
      <FormField label="Code" required className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input className="form-control" required maxLength={32} placeholder="e.g. WEB101" value={form.code} onChange={set("code")} />
      </FormField>
      <FormField label="Title" required className="col-md-8 col-12 mb-2" labelClass="w-80p">
        <input className="form-control" required maxLength={160} value={form.title} onChange={set("title")} />
      </FormField>
      <FormField label="Category" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input className="form-control" maxLength={64} placeholder="e.g. Technology" value={form.category} onChange={set("category")} />
      </FormField>
      {pickInstructor && (
        <FormField label="Instructor" className="col-md-6 col-12 mb-2" labelClass="w-100p">
          <SelectPicker className="form-select form-select-sm" value={form.instructor_id}
            options={[{ value: "", label: "-- Not assigned --" }, ...instructorOptions]} onChange={set("instructor_id")} />
        </FormField>
      )}
      <FormField label="Starts" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="date" className="form-control" value={form.start_date} onChange={set("start_date")} />
      </FormField>
      <FormField label="Ends" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="date" className="form-control" min={form.start_date || undefined} value={form.end_date} onChange={set("end_date")} />
      </FormField>
      <FormField label="Status" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={STATUS_LIST} onChange={set("status")} />
      </FormField>
      <div className="col-12 mb-2">
        <label className="small mb-1">Course Thumbnail</label>
        <div className="ui-course-thumb-wrap">
          <div className="ui-course-thumb-preview">
            {thumbPreview
              ? <img src={thumbPreview} alt="Course thumbnail" onError={() => setPreviewErr(true)} />
              : <i className="fas fa-image fa-lg opacity-50" />}
          </div>
          <div className="flex-grow-1 min-w-0" style={{ minWidth: 220 }}>
            <div className="d-flex gap-2 align-items-center flex-wrap mb-2">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="d-none" onChange={onPickFile} />
              <button type="button" className="btn btn-sm btn-outline-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? <><i className="fas fa-circle-notch fa-spin me-1" />Uploading {uploadPct}%</> : <><i className="fas fa-upload me-1" />{form.thumbnail_url ? "Change image" : "Upload image"}</>}
              </button>
              {form.thumbnail_url && (
                <button type="button" className="btn btn-sm btn-outline-danger" disabled={uploading}
                  onClick={() => { setPreviewErr(false); setUploadErr(""); setForm((f) => ({ ...f, thumbnail_url: "" })); }}>
                  <i className="fas fa-trash-can me-1" />Remove
                </button>
              )}
            </div>
            <input className="form-control form-control-sm" maxLength={512} placeholder="Upload an image or paste https://..."
              value={form.thumbnail_url} onChange={(e) => { setPreviewErr(false); set("thumbnail_url")(e); }} />
            {uploadErr && <div className="text-danger small mt-1"><i className="fas fa-circle-exclamation me-1" />{uploadErr}</div>}
          </div>
        </div>
      </div>
      <div className="col-12 mb-2">
        <label className="small mb-1">Description</label>
        <textarea className="form-control form-control-sm" rows={4} maxLength={5000} value={form.description} onChange={set("description")} />
      </div>
    </FormModal>
  );
}

/* students of a course: list + add (multi-select) + remove */
function EnrollmentModal({ course, onClose }) {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [rows, loading, error, reload] = useLoad(() => courseService.students(course.id), [course.id]);
  const [all] = useLoad(() => (can(E.add) ? courseService.allStudents() : Promise.resolve({ data: [] })), []);
  const [pick, setPick] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const enrolledIds = rows.map((r) => r.id);
  const pickOptions = all.filter((s) => !enrolledIds.includes(s.id)).map((s) => ({ value: s.id, label: `${s.name} (${s.email})` }));

  const run = async (fn) => {
    setBusy(true); setMsg(null);
    try { const r = await fn(); setMsg({ ok: true, text: r.message }); reload(); } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  };

  return (
    <Modal show onClose={onClose} title={`Students - ${course.code} ${course.title}`} dialogClass="modal-lg modal-fullscreen-sm-down">
      {can(E.add) && (
        <div className="d-flex gap-2 mb-3 align-items-start">
          <div className="flex-grow-1">
            <SelectPicker multiple title="-- Select students to enroll --" className="form-select form-select-sm" value={pick} options={pickOptions} onChange={setPick} />
          </div>
          <button type="button" className="btn btn-sm btn-primary text-nowrap" disabled={!pick.length || busy}
            onClick={() => run(async () => { const r = await courseService.enroll(course.id, pick); setPick([]); return r; })}>
            <i className="fas fa-user-plus" /> Enroll
          </button>
        </div>
      )}
      {msg && <div className={`alert py-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>{msg.text}</div>}
      {error ? <div className="alert alert-danger">{error}</div> : loading ? <div className="p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div> : (
        <DataTable rows={rows} wrap={false} columnsChooser={false} emptyText="No students enrolled yet"
          columns={[
            { key: "slno", label: "#", slno: true, thClass: "text-center w-60p", tdClass: "text-center" },
            { key: "name", label: "Student", text: (r) => `${r.name} ${r.email}`, render: (r) => <TitleCell avatar name={r.name} sub={r.email} /> },
            { key: "enrolled_on", label: "Enrolled", tdClass: "text-nowrap", render: (r) => dmy(r.enrolled_on) },
            {
              key: "x", label: "Action", noPrint: true, tdClass: "text-center text-nowrap", text: () => "",
              render: (r) => (
                <Actions>
                  {canViewProfile(user, "student", r.id) && (
                    <ActBtn icon="fas fa-id-card" tone="violet" title="Profile" onClick={() => { onClose(); navigate(`/profile/${r.id}`); }} />
                  )}
                  {can(E.del) && (
                    <ActBtn icon="fas fa-user-minus" tone="danger" title="Remove from course" disabled={busy} onClick={() => run(() => courseService.unenroll(course.id, r.id))} />
                  )}
                </Actions>
              ),
            },
          ]} />
      )}
    </Modal>
  );
}
