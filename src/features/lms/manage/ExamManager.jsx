/* =============================================================================
 * FILE    : src/features/lms/manage/ExamManager.jsx
 * PURPOSE : Staff view of exams:
 *   - list + add / edit (Online = question bank, Offline = marks entry)
 *   - Questions pop-up : MCQ / True-False builder (online exams, before attempts)
 *   - Results pop-up   : every enrolled student's result; enter / override marks
 * FLOW    : create online exam as Draft -> add questions -> edit -> Published.
 * PERMS   : 141 View, 142 Add, 143 Edit (+ questions), 144 Delete, 145 Enter marks
 * ========================================================================== */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useListQuery } from "../../../hooks/useListQuery.js";
import { useRecord } from "../../../hooks/useRecord.js";
import { examService } from "../../../services/lmsService.js";
import { PERM, canViewProfile } from "../../../utils/permissions.js";
import { DEFAULT_ITEMS_PER_PAGE } from "../../../config/appConfig.js";
import { SearchPanel, FilterField, SearchInput, PerPageSelect, SearchButtons, ResultBox, ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import DataTable from "../../../components/tables/DataTable.jsx";
import Modal from "../../../components/modals/Modal.jsx";
import FormModal, { FormField, ConfirmDeleteModal } from "../../../components/modals/FormModal.jsx";
import { Badge, fmtDateTime, opts, toLocalInput, nowLocalInput, useCourseOptions, useLoad } from "../shared.jsx";
import { TitleCell, DateChip, Count, Progress, Actions, ActBtn } from "../../../components/common/Cells.jsx";
import { AudiencePicker, AudienceChip, audienceForm } from "../audience.jsx";

const X = PERM.EXAM;
const MODES = ["Online", "Offline"];
const STATUS = ["Draft", "Published", "Closed"];

export default function ExamManager({ columnsKey = "exams" }) {
  const { can } = useAuth();
  const courseFilter = useCourseOptions(false, true);
  const manageCourses = useCourseOptions("teach");
  const q = useListQuery(examService.list, { search: "", course_id: "", mode: "", status: "", items_per_page: DEFAULT_ITEMS_PER_PAGE });
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [questions, setQuestions] = useState(null);
  const [results, setResults] = useState(null);

  const columns = [
    { key: "title", label: "Exam", text: (r) => `${r.title} ${r.course_code}`,
      render: (r) => <TitleCell icon={r.mode === "Online" ? "fas fa-laptop-code" : "fas fa-pen-to-square"} name={r.course_code} title={r.title}
        sub={<><span className="ui-code me-1">{r.course_code}</span>{r.course}</>} /> },
    { key: "mode", label: "Mode", thClass: "text-center", tdClass: "text-center", text: (r) => r.mode, render: (r) => <Badge value={r.mode} /> },
    { key: "audience", label: "For", text: (r) => (r.audience === "batches" ? r.batch_names : r.audience === "students" ? `${r.audience_count} students` : "Whole course"),
      render: (r) => <AudienceChip row={r} /> },
    { key: "start_at", label: "Date", tdClass: "text-nowrap", text: (r) => r.start_at, render: (r) => <DateChip value={r.start_at} time={`${r.duration_min} min`} /> },
    { key: "marks", label: "Marks", thClass: "text-center", tdClass: "text-center", text: (r) => `${r.total_marks}/${r.pass_marks}`,
      render: (r) => <><div className="fw-bold">{r.total_marks}</div><div className="ui-title-cell-sub">pass {r.pass_marks}</div></> },
    { key: "questions", label: "Questions", thClass: "text-center", tdClass: "text-center", text: (r) => String(r.questions ?? ""),
      render: (r) => (r.mode === "Online" ? <Count icon="fas fa-list-check" value={r.questions} /> : <span className="text-muted small">offline</span>) },
    { key: "results", label: "Results", thClass: "text-center", tdClass: "text-center", text: (r) => `${r.results}/${r.enrolled}`,
      render: (r) => <Progress value={Number(r.enrolled) ? (100 * Number(r.results)) / Number(r.enrolled) : null} label={`${r.results}/${r.enrolled}`} /> },
    { key: "status", label: "Status", thClass: "text-center", tdClass: "text-center", text: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    {
      key: "action", label: "Action", noPrint: true, thClass: "text-center", tdClass: "text-center text-nowrap", text: () => "",
      render: (r) => (
        <Actions>
          {r.mode === "Online" && can(X.edit) && <ActBtn icon="fas fa-list-check" tone="violet" title="Questions" onClick={() => setQuestions(r)} />}
          <ActBtn icon="fas fa-square-poll-vertical" tone="success" title="Results / marks" onClick={() => setResults(r)} />
          {can(X.edit) && <ActBtn icon="fas fa-pen" tone="warn" title="Edit" onClick={() => setEdit({ id: r.id })} />}
          {can(X.del) && <ActBtn icon="fas fa-trash-can" tone="danger" title="Delete" onClick={() => setDel({ id: r.id })} />}
        </Actions>
      ),
    },
  ];

  return (
    <>
      <SearchPanel
        formId={6001}
        filters={(
          <>
            <FilterField label="Course">
              <SelectPicker className="form-select form-select-sm" value={q.filters.course_id} options={courseFilter} onChange={(v) => q.setFilter("course_id", v)} />
            </FilterField>
            <FilterField label="Mode">
              <SelectPicker className="form-select form-select-sm" value={q.filters.mode} options={[{ value: "", label: "-- ALL --" }, ...opts(MODES)]} liveSearch={false} onChange={(v) => q.setFilter("mode", v)} />
            </FilterField>
            <FilterField label="Status">
              <SelectPicker className="form-select form-select-sm" value={q.filters.status} options={[{ value: "", label: "-- ALL --" }, ...opts(STATUS)]} liveSearch={false} onChange={(v) => q.setFilter("status", v)} />
            </FilterField>
            <FilterField label="Search">
              <SearchInput placeholder="Exam or course.." value={q.filters.search} onSearch={(v) => q.setFilter("search", v)} />
            </FilterField>
            <FilterField label="Per Page">
              <PerPageSelect value={q.filters.items_per_page} onChange={(v) => q.setFilter("items_per_page", v)} />
            </FilterField>
            <SearchButtons addLabel="Add Exam" onAdd={can(X.add) && manageCourses.length ? () => setEdit({ id: 0, course_id: q.filters.course_id }) : null}
              onRefresh={() => q.search(1)} onReset={q.reset} />
          </>
        )}
      >
        <ResultBox loading={q.loading && !q.data} error={q.error}>
          <DataTable title="Exams" rows={q.rows} columns={columns} pagination={q.pagination} onPage={(p) => q.search(p)} download columnsKey={columnsKey} />
        </ResultBox>
      </SearchPanel>

      {edit && <ExamForm id={edit.id} courseId={edit.course_id} courses={manageCourses} onClose={() => setEdit(null)} onSaved={() => q.search()} />}
      {questions && <QuestionBuilder exam={questions} onClose={() => { setQuestions(null); q.search(); }} />}
      {results && <ResultsModal exam={results} canGrade={can(X.grade)} onClose={() => { setResults(null); q.search(); }} />}
      <ConfirmDeleteModal show={!!del} onClose={() => setDel(null)} title="Delete Exam" message="Delete this exam and hide its results?"
        onConfirm={() => examService.remove(del.id)} onSuccess={() => q.search()} />
    </>
  );
}

function ExamForm({ id, courseId, courses, onClose, onSaved }) {
  const { form, setForm, set, loading, loadError } = useRecord(id, examService.get, (d) => ({
    course_id: d.course_id, title: d.title || "", mode: d.mode, start_at: toLocalInput(d.start_at), duration_min: d.duration_min,
    total_marks: d.total_marks, pass_marks: d.pass_marks, instructions: d.instructions || "", status: d.status, questions: d.questions,
    ...audienceForm(d),
  }), { course_id: courseId || "", title: "", mode: "Online", start_at: nowLocalInput(60 * 24), duration_min: 30, total_marks: 0, pass_marks: 0, instructions: "", status: "Draft", questions: 0,
    ...audienceForm() });
  const online = form.mode === "Online";

  return (
    <FormModal show onClose={onClose} title={`${id > 0 ? "Edit" : "Add"} Exam`} dialogClass="modal-lg modal-fullscreen-sm-down"
      loading={loading} loadError={loadError} onSubmit={() => examService.save(id, form)} onSuccess={onSaved}>
      <FormField label="Course" required labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" required value={form.course_id} options={courses} onChange={(v) => setForm((f) => ({ ...f, course_id: v, batch_ids: [], student_ids: [] }))} />
      </FormField>
      <FormField label="Title" required labelClass="w-100p">
        <input className="form-control" required maxLength={160} value={form.title} onChange={set("title")} />
      </FormField>
      <FormField label="Mode" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" value={form.mode} options={opts(MODES)} liveSearch={false} onChange={set("mode")} />
      </FormField>
      <FormField label="Status" className="col-md-6 col-12 mb-2" labelClass="w-80p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={opts(STATUS)} liveSearch={false} onChange={set("status")} />
      </FormField>
      <FormField label={online ? "Opens at" : "Exam date"} required className="col-md-7 col-12 mb-2" labelClass="w-100p">
        <input type="datetime-local" className="form-control" required value={form.start_at} onChange={set("start_at")} />
      </FormField>
      <FormField label="Minutes" required className="col-md-5 col-12 mb-2" labelClass="w-80p">
        <input type="number" className="form-control" required min={1} max={600} value={form.duration_min} onChange={set("duration_min")} />
      </FormField>
      <FormField label="Total marks" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input type="number" className="form-control" min={0} step="0.5" disabled={online} value={form.total_marks} onChange={set("total_marks")} />
      </FormField>
      <FormField label="Pass marks" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input type="number" className="form-control" min={0} step="0.5" value={form.pass_marks} onChange={set("pass_marks")} />
      </FormField>
      {online && (
        <div className="col-12 small text-muted mb-2">
          <i className="fas fa-circle-info me-1" />Online: total marks = sum of the question marks. Save as <b>Draft</b>, add questions (<i className="fas fa-list-check" />), then set <b>Published</b>.
          Students can start it from the "Opens at" time until it is Closed; the timer runs from each student's start.
        </div>
      )}
      <AudiencePicker courseId={form.course_id} form={form} setForm={setForm} />
      <div className="col-12 mb-2">
        <label className="small mb-1">Instructions</label>
        <textarea className="form-control form-control-sm" rows={3} maxLength={4000} value={form.instructions} onChange={set("instructions")} />
      </div>
    </FormModal>
  );
}

const newQuestion = () => ({ qtype: "MCQ", question: "", options: ["", "", "", ""], answer: 0, marks: 1 });

function QuestionBuilder({ exam, onClose }) {
  const [loaded, loading, error] = useLoad(() => examService.questions(exam.id), [exam.id]);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!loading) setList(loaded.length ? loaded.map((q) => ({ ...q, options: [...q.options] })) : [newQuestion()]); }, [loaded, loading]);

  const upd = (i, patch) => setList((l) => l.map((q, k) => (k === i ? { ...q, ...patch } : q)));
  const move = (i, d) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const total = list.reduce((s, q) => s + (Number(q.marks) || 0), 0);
  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const r = await examService.saveQuestions(exam.id, list.map((q) => ({ ...q, options: q.qtype === "TF" ? ["True", "False"] : q.options.filter((o) => o.trim() !== "") })));
      setMsg({ ok: true, text: r.message });
    } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setSaving(false); }
  };

  return (
    <Modal show onClose={onClose} title={`Questions - ${exam.title}`} dialogClass="modal-xl modal-fullscreen-lg-down" scrollable>
      {error ? <ErrorCard message={error} /> : loading ? <div className="p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div> : (
        <>
          {list.map((q, i) => (
            <div key={i} className="border rounded p-2 mb-2">
              <div className="d-flex gap-2 align-items-center mb-2 flex-wrap">
                <span className="fw-bold">Q{i + 1}</span>
                <select className="form-select form-select-sm w-auto" value={q.qtype} onChange={(e) => upd(i, { qtype: e.target.value, answer: 0, options: e.target.value === "TF" ? ["True", "False"] : ["", "", "", ""] })}>
                  <option value="MCQ">Multiple choice</option><option value="TF">True / False</option>
                </select>
                <div className="input-group input-group-sm w-auto"><span className="input-group-text">Marks</span>
                  <input type="number" className="form-control" style={{ width: 80 }} min={0.5} step="0.5" value={q.marks} onChange={(e) => upd(i, { marks: e.target.value })} /></div>
                <div className="ms-auto">
                  <button type="button" className="btn btn-sm btn-light" title="Up" onClick={() => move(i, -1)}><i className="fas fa-arrow-up" /></button>
                  <button type="button" className="btn btn-sm btn-light" title="Down" onClick={() => move(i, 1)}><i className="fas fa-arrow-down" /></button>
                  <button type="button" className="btn btn-sm btn-light text-danger" title="Remove" onClick={() => setList((l) => l.filter((_, k) => k !== i))}><i className="fas fa-trash" /></button>
                </div>
              </div>
              <textarea className="form-control form-control-sm mb-2" rows={2} placeholder="Question text" maxLength={2000} value={q.question} onChange={(e) => upd(i, { question: e.target.value })} />
              <div className="row g-1">
                {q.options.map((o, oi) => (
                  <div key={oi} className="col-12 col-md-6">
                    <div className="input-group input-group-sm">
                      <div className="input-group-text">
                        <input className="form-check-input mt-0" type="radio" name={`ans_${i}`} title="Correct answer" checked={Number(q.answer) === oi} onChange={() => upd(i, { answer: oi })} />
                      </div>
                      <input className="form-control" disabled={q.qtype === "TF"} placeholder={`Option ${oi + 1}`} maxLength={500} value={o}
                        onChange={(e) => upd(i, { options: q.options.map((x, k) => (k === oi ? e.target.value : x)) })} />
                      {q.qtype === "MCQ" && q.options.length > 2 && (
                        <button type="button" className="btn btn-outline-secondary" title="Remove option"
                          onClick={() => upd(i, { options: q.options.filter((_, k) => k !== oi), answer: Number(q.answer) === oi ? 0 : Number(q.answer) > oi ? Number(q.answer) - 1 : q.answer })}>×</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {q.qtype === "MCQ" && q.options.length < 8 && (
                <button type="button" className="btn btn-link btn-sm px-0" onClick={() => upd(i, { options: [...q.options, ""] })}>+ option</button>
              )}
              <div className="small text-muted">Tick the radio button of the correct answer.</div>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline-primary mb-3" onClick={() => setList((l) => [...l, newQuestion()])}><i className="fas fa-plus" /> Add question</button>
          {msg && <div className={`alert py-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>{msg.text}</div>}
          <div className="d-flex justify-content-between align-items-center border-top pt-2">
            <span className="small">{list.length} question(s) | total marks <b>{total}</b></span>
            <div>
              <button type="button" className="btn btn-sm btn-success me-2 w-140p" disabled={saving} onClick={save}>{saving ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-check" />} Save questions</button>
              <button type="button" className="btn btn-sm btn-secondary w-140p" onClick={onClose}><i className="fas fa-times" /> Close</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

function ResultsModal({ exam, canGrade, onClose }) {
  const { user } = useAuth();
  const [data, loading, error, reload] = useLoad(() => examService.results(exam.id), [exam.id], null);
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setMarks(Object.fromEntries(data.rows.map((r) => [r.student_id, { marks: r.marks ?? "", remarks: r.remarks || "" }]))); }, [data]);

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const r = await examService.saveMarks(exam.id, Object.entries(marks).map(([student_id, v]) => ({ student_id, ...v })));
      setMsg({ ok: true, text: r.message }); reload();
    } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setSaving(false); }
  };

  return (
    <Modal show onClose={onClose} title={`Results - ${exam.title}`} dialogClass="modal-lg modal-fullscreen-sm-down" scrollable>
      {error ? <ErrorCard message={error} /> : loading || !data ? <div className="p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div> : (
        <>
          <div className="small text-muted mb-2">{exam.course_code} | {exam.mode} | total {data.exam.total_marks}, pass {data.exam.pass_marks}
            {exam.mode === "Online" && " | online scores are calculated automatically; enter marks only to override"}</div>
          <div className="table-responsive">
            <table className="table ui-table ui-boxed table-hover align-middle">
              <thead><tr className="ui-thead"><td>Student</td><td className="text-center">Status</td><td className="text-center" style={{ width: 120 }}>Marks</td><td>Remarks</td><td className="text-center">Result</td></tr></thead>
              <tbody>
                {data.rows.map((r) => {
                  const m = marks[r.student_id] || { marks: "", remarks: "" };
                  return (
                    <tr key={r.student_id}>
                      <td><TitleCell avatar name={r.student} title={canViewProfile(user, "student", r.student_id) ? <Link to={`/profile/${r.student_id}`} className="text-decoration-none" onClick={onClose}>{r.student}</Link> : r.student} sub={r.submitted_at ? fmtDateTime(r.submitted_at) : "not submitted"} /></td>
                      <td className="text-center">{r.status ? <Badge value={r.status} /> : <span className="small text-muted">No result</span>}</td>
                      <td className="text-center">{canGrade
                        ? <input type="number" className="form-control form-control-sm text-end" min={0} max={data.exam.total_marks} step="0.5" value={m.marks} onChange={(e) => setMarks((x) => ({ ...x, [r.student_id]: { ...m, marks: e.target.value } }))} />
                        : (r.marks ?? "-")}</td>
                      <td>{canGrade
                        ? <input className="form-control form-control-sm" maxLength={256} value={m.remarks} onChange={(e) => setMarks((x) => ({ ...x, [r.student_id]: { ...m, remarks: e.target.value } }))} />
                        : r.remarks}</td>
                      <td className="text-center">{r.passed === null ? "" : r.passed ? <Badge value="Completed">Pass</Badge> : <Badge value="Absent">Fail</Badge>}</td>
                    </tr>
                  );
                })}
                {!data.rows.length && <tr><td colSpan={5} className="text-center text-muted py-3">No students enrolled</td></tr>}
              </tbody>
            </table>
          </div>
          {msg && <div className={`alert py-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>{msg.text}</div>}
          {canGrade && data.rows.length > 0 && (
            <button type="button" className="btn btn-success ui-add-btn" disabled={saving} onClick={save}>{saving ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-check" />} Save marks</button>
          )}
        </>
      )}
    </Modal>
  );
}
