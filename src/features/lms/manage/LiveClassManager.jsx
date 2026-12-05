/* =============================================================================
 * FILE    : src/features/lms/manage/LiveClassManager.jsx
 * PURPOSE : Staff view of live classes: upcoming / past / all, schedule a class
 *           with a pasted link or a meeting the server creates (Zoom / Dyte /
 *           Google Meet - only those the user's group may use and .env has keys
 *           for), for the whole course, chosen batches or picked students;
 *           optionally post it to Google Classroom. Jump to attendance.
 *   <LiveClassManager attendancePath="/tenant/attendance" />
 * PERMS   : 121 View, 122 Add, 123 Edit, 124 Delete, 132 Mark attendance (button),
 *           151 Zoom, 152 Dyte, 153 Google Meet, 154 Google Classroom, 155 Paste link
 * ========================================================================== */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useListQuery } from "../../../hooks/useListQuery.js";
import { useRecord } from "../../../hooks/useRecord.js";
import { liveClassService } from "../../../services/lmsService.js";
import { PERM } from "../../../utils/permissions.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../../components/modals/FormModal.jsx";
import { Badge, JoinButton, opts, toLocalInput, nowLocalInput, useCourseOptions } from "../shared.jsx";
import { TitleCell, DateChip, Progress, Actions, ActBtn } from "../../../components/common/Cells.jsx";
import { AudiencePicker, AudienceChip, ProviderPicker, useProviders, audienceForm, PROVIDER_ICON } from "../audience.jsx";

const P = PERM.LIVE_CLASS;
const STATUS = ["Scheduled", "Completed", "Cancelled"];
const PLATFORMS = ["Google Meet", "Zoom", "Cloudflare RealtimeKit", "Dyte", "Microsoft Teams", "Other"];
const WHEN = [{ value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }, { value: "", label: "All" }];

export default function LiveClassManager({ attendancePath, columnsKey = "live_classes" }) {
  const { can } = useAuth();
  const navigate = useNavigate();
  const courseFilter = useCourseOptions(false, true);
  const manageCourses = useCourseOptions("teach");
  const q = useListQuery(liveClassService.list, { search: "", course_id: "", when: "upcoming", status: "", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);

  const columns = [
    { key: "start_at", label: "When", tdClass: "text-nowrap", text: (r) => r.start_at, render: (r) => <DateChip value={r.start_at} time={`${r.duration_min} min`} /> },
    { key: "title", label: "Class", text: (r) => `${r.title} ${r.course_code}`,
      render: (r) => <TitleCell icon="fas fa-video" name={r.course_code} title={r.title} sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
    { key: "instructor", label: "Instructor", text: (r) => r.instructor || "", render: (r) => (r.instructor ? <TitleCell avatar name={r.instructor} sub={r.platform || "Online"} /> : "") },
    { key: "audience", label: "For", text: (r) => (r.audience === "batches" ? r.batch_names : r.audience === "students" ? `${r.audience_count} students` : "Whole course"),
      render: (r) => (
        <div className="d-flex flex-column align-items-start gap-1">
          <AudienceChip row={r} />
          <span className="small text-muted">
            <i className={`${PROVIDER_ICON[r.provider] || "fas fa-link"} me-1`} />{r.provider === "manual" ? (r.meeting_url ? "Pasted link" : "No link yet") : r.platform}
            {r.on_classroom && <i className="fas fa-chalkboard ms-2 text-success" title="Posted to Google Classroom" />}
          </span>
        </div>
      ) },
    { key: "attendance", label: "Attendance", thClass: "text-center", tdClass: "text-center", text: (r) => `${r.present}/${r.marked}`,
      render: (r) => (r.marked ? <Progress value={(100 * Number(r.present)) / Number(r.marked)} label={`${r.present}/${r.marked}`} /> : <span className="text-muted small">not marked</span>) },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => (r.is_live ? "Live" : r.status), render: (r) => (r.is_live ? <span className="badge-status ok"><i className="fas fa-circle fa-beat me-1" />Live</span> : <Badge value={r.status} />) },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          <JoinButton cls={r} />
          {attendancePath && can(PERM.ATTENDANCE.mark) && r.status !== "Cancelled" && (
            <ActBtn icon="fas fa-clipboard-user" tone="success" title="Mark attendance" onClick={() => navigate(`${attendancePath}?class=${r.id}`)} />
          )}
          {can(P.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(P.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <SearchPanel
        formId={4001}
        filters={(
          <>
            <FilterField label="Show">
              <SelectPicker className="form-select form-select-sm" value={q.filters.when} options={WHEN} liveSearch={false} onChange={(v) => q.setFilter("when", v)} />
            </FilterField>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={[{ value: "", label: "-- ALL --" }, ...opts(STATUS)]} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Search">
              <SearchInput placeholder="Class or course.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Schedule Class" onAdd={can(P.add) && manageCourses.length ? () => setEdit({ id: 0, course_id: q.filters.course_id }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Live Classes" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <LiveClassForm id={edit.id} courseId={edit.course_id} courses={manageCourses} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Live Class" message="Delete this class? Its attendance will no longer be shown."
        onConfirm={() => liveClassService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

function LiveClassForm({ id, courseId, courses, onClose, onSaved }) {
  const providers = useProviders();
  const [current, setCurrent] = useState(null);      // provider the class already uses
  const { form, setForm, set, loading, loadError } = useRecord(id, liveClassService.get, (d) => {
    setCurrent(d.provider);
    return {
      course_id: d.course_id, title: d.title || "", start_at: toLocalInput(d.start_at), duration_min: d.duration_min,
      provider: d.provider || "manual", platform: d.platform || "", meeting_url: d.provider === "manual" ? d.meeting_url || "" : "",
      notes: d.notes || "", status: d.status, post_classroom: false, on_classroom: d.on_classroom,
      ...audienceForm(d),
    };
  }, { course_id: courseId || "", title: "", start_at: nowLocalInput(60 * 24), duration_min: 60, provider: "manual", platform: "Google Meet",
    meeting_url: "", notes: "", status: "Scheduled", post_classroom: false, ...audienceForm() });

  // a new class starts with the first automatic provider the user may use
  useEffect(() => {
    if (id > 0 || providers.loading) return;
    const first = ["zoom", "gmeet", "dyte"].find((k) => providers.usable(k));
    if (first) setForm((f) => (f.provider === "manual" && !f.meeting_url ? { ...f, provider: first } : f));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers.loading]);

  const changeCourse = (v) => setForm((f) => ({ ...f, course_id: v, batch_ids: [], student_ids: [] }));
  const canClassroom = providers.usable("classroom");
  const auto = form.provider !== "manual";

  const submit = async () => {
    const r = await liveClassService.save(id, form);
    return r?.data?.warning ? { ...r, message: `${r.message} ${r.data.warning}` } : r;
  };

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Schedule"} Live Class`} dialogClass="modal-lg modal-fullscreen-sm-down"
      loading={loading} loadError={loadError} onSubmit={submit} onSuccess={onSaved}>
      <FormField label="Course" required labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" required value={form.course_id} options={courses} onChange={changeCourse} />
      </FormField>
      <FormField label="Title" required labelClass="w-100p">
        <input className="form-control" required maxLength={160} placeholder="e.g. Week 3 - CSS workshop" value={form.title} onChange={set("title")} />
      </FormField>
      <FormField label="Starts" required className="col-md-5 col-12 mb-2" labelClass="w-100p">
        <input type="datetime-local" className="form-control" required value={form.start_at} onChange={set("start_at")} />
      </FormField>
      <FormField label="Minutes" required className="col-md-3 col-12 mb-2" labelClass="w-80p">
        <input type="number" className="form-control" required min={5} max={600} value={form.duration_min} onChange={set("duration_min")} />
      </FormField>
      <FormField label="Status" className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={opts(STATUS)} onChange={set("status")} />
      </FormField>

      <div className="col-12 mb-2 mt-1">
        <div className="ui-section-label">Meeting</div>
        <ProviderPicker providers={providers} value={form.provider} current={current} onChange={(v) => setForm((f) => ({ ...f, provider: v }))} />
      </div>
      {auto ? (
        <div className="col-12 mb-2">
          <div className="alert alert-info py-2 small mb-0">
            <i className="fas fa-wand-magic-sparkles me-1" />
            {current === form.provider && id > 0
              ? "The meeting is updated automatically when you change the title or time."
              : "The meeting is created automatically when you save. Students join with the Join button."}
          </div>
        </div>
      ) : (
        <>
          <FormField label="Platform" className="col-md-4 col-12 mb-2" labelClass="w-80p">
            <SelectPicker className="form-select form-select-sm" value={form.platform} options={[{ value: "", label: "--" }, ...opts(PLATFORMS)]} onChange={set("platform")} />
          </FormField>
          <FormField label="Link" className="col-md-8 col-12 mb-2" labelClass="w-60p">
            <input type="url" className="form-control" maxLength={512} placeholder="https://meet.google.com/... (can be added later)" value={form.meeting_url} onChange={set("meeting_url")} />
          </FormField>
        </>
      )}

      <AudiencePicker courseId={form.course_id} form={form} setForm={setForm} />

      {canClassroom && !form.on_classroom && (
        <div className="col-12 mb-2">
          <label className="form-check d-flex align-items-center gap-2 mb-0">
            <input type="checkbox" className="form-check-input m-0" checked={!!form.post_classroom} onChange={set("post_classroom")} />
            <span className="small"><i className="fas fa-chalkboard me-1 text-success" />Post this class to Google Classroom
              <span className="text-muted"> (the course must be linked first)</span></span>
          </label>
        </div>
      )}
      {form.on_classroom && <div className="col-12 mb-2 small text-success"><i className="fas fa-chalkboard me-1" />Posted to Google Classroom - the post is updated on save.</div>}

      <div className="col-12 mb-2">
        <label className="small mb-1">Notes for students</label>
        <textarea className="form-control form-control-sm" rows={3} maxLength={2000} value={form.notes} onChange={set("notes")} />
      </div>
    </FormModal>
  );
}
