/* =============================================================================
 * FILE    : src/features/lms/manage/LessonManager.jsx
 * PURPOSE : Staff view of lessons: filter by course, list (course order), add /
 *           edit pop-up with content, video link and resource link, preview.
 * PERMS   : 111 View, 112 Add, 113 Edit, 114 Delete
 * ========================================================================== */
import { useState } from "react";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useListQuery } from "../../../hooks/useListQuery.js";
import { useRecord } from "../../../hooks/useRecord.js";
import { lessonService } from "../../../services/lmsService.js";
import { PERM } from "../../../utils/permissions.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox } from "../../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import Modal from "../../../components/modals/Modal.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../../components/modals/FormModal.jsx";
import { STATUS_FILTER, STATUS_LIST, Badge, useCourseOptions } from "../shared.jsx";
import { LessonContent } from "../learn/LessonViewer.jsx";
import { TitleCell, Count, Actions, ActBtn } from "../../../components/common/Cells.jsx";

const P = PERM.LESSON;
const EMPTY = { course_id: "", sort_order: 1, title: "", content: "", video_url: "", resource_url: "", duration_min: "", status: "Active" };

export default function LessonManager({ columnsKey = "lessons" }) {
  const { can } = useAuth();
  const courseFilter = useCourseOptions(false, true);
  const manageCourses = useCourseOptions(true);
  const q = useListQuery(lessonService.list, { search: "", course_id: "", status: "", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [view, setView] = useState(null);

  const columns = [
    { key: "sort_order", label: "#", thClass: "text-center w-60p", tdClass: "text-center", render: (r) => <span className="ui-slno">{r.sort_order}</span> },
    { key: "title", label: "Lesson", text: (r) => r.title,
      render: (r) => <TitleCell icon={r.video_url ? "fas fa-circle-play" : "fas fa-file-lines"} name={r.course_code} title={r.title}
        sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
    { key: "media", label: "Content", thClass: "text-center", tdClass: "text-center", text: (r) => [r.video_url && "Video", r.resource_url && "Resource"].filter(Boolean).join(", "),
      render: (r) => (
        <span className="ui-media">
          <span className={`tone-pink${r.video_url ? "" : " off"}`} title={r.video_url ? "Has video" : "No video"}><i className="fas fa-play" /></span>
          <span className={`tone-blue${r.content ? "" : " off"}`} title={r.content ? "Has notes" : "No notes"}><i className="fas fa-align-left" /></span>
          <span className={`tone-amber${r.resource_url ? "" : " off"}`} title={r.resource_url ? "Has resource" : "No resource"}><i className="fas fa-paperclip" /></span>
        </span>
      ) },
    { key: "duration_min", label: "Duration", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.duration_min ?? ""),
      render: (r) => (r.duration_min ? <Count icon="far fa-clock" value={`${r.duration_min} min`} /> : <span className="text-muted small">--</span>) },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          <ActBtn icon="fas fa-eye" tone="primary" title="Preview" onClick={() => setView(r)} />
          {can(P.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(P.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <SearchPanel
        formId={3001}
        filters={(
          <>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Search">
              <SearchInput placeholder="Lesson title.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={STATUS_FILTER} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Lesson" onAdd={can(P.add) && manageCourses.length ? () => setEdit({ id: 0, course_id: q.filters.course_id }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Lessons" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <LessonForm id={edit.id} courseId={edit.course_id} courses={manageCourses} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      {view && (
        <Modal show onClose={() => setView(null)} title={view.title} dialogClass="modal-lg modal-fullscreen-sm-down">
          <LessonContent lesson={view} />
        </Modal>
      )}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Lesson" message="Are you sure you want to delete this lesson?"
        onConfirm={() => lessonService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

function LessonForm({ id, courseId, courses, onClose, onSaved }) {
  const { form, set, loading, loadError } = useRecord(id, lessonService.get, (d) => ({
    course_id: d.course_id, sort_order: d.sort_order, title: d.title || "", content: d.content || "",
    video_url: d.video_url || "", resource_url: d.resource_url || "", duration_min: d.duration_min ?? "", status: d.status || "Active",
  }), { ...EMPTY, course_id: courseId || "" });

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Lesson`} dialogClass="modal-lg modal-fullscreen-sm-down"
      loading={loading} loadError={loadError} onSubmit={() => lessonService.save(id, form)} onSuccess={onSaved}>
      <FormField label="Course" required className="col-md-8 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" required value={form.course_id} options={courses} onChange={set("course_id")} />
      </FormField>
      <FormField label="Order" required className="col-md-4 col-12 mb-2" labelClass="w-80p">
        <input type="number" className="form-control" required min={1} max={9999} value={form.sort_order} onChange={set("sort_order")} />
      </FormField>
      <FormField label="Title" required labelClass="w-80p">
        <input className="form-control" required maxLength={160} value={form.title} onChange={set("title")} />
      </FormField>
      <FormField label="Video link" labelClass="w-120p">
        <input type="url" className="form-control" maxLength={512} placeholder="https://www.youtube.com/watch?v=..." value={form.video_url} onChange={set("video_url")} />
      </FormField>
      <FormField label="Resource link" labelClass="w-120p">
        <input type="url" className="form-control" maxLength={512} placeholder="https:// (slides, PDF, notes...)" value={form.resource_url} onChange={set("resource_url")} />
      </FormField>
      <FormField label="Minutes" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <input type="number" className="form-control" min={0} max={1440} value={form.duration_min} onChange={set("duration_min")} />
      </FormField>
      <FormField label="Status" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={STATUS_LIST} onChange={set("status")} />
      </FormField>
      <div className="col-12 mb-2">
        <label className="small mb-1">Lesson content</label>
        <textarea className="form-control form-control-sm" rows={8} maxLength={20000} value={form.content} onChange={set("content")}
          placeholder="Notes, explanation, tasks... (blank lines start a new paragraph)" />
      </div>
    </FormModal>
  );
}
