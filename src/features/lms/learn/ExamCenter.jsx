/* =============================================================================
 * FILE    : src/features/lms/learn/ExamCenter.jsx
 * PURPOSE : Learner exams.
 *   <ExamCenter mode="student" />  exam list with Start / Resume (online exams),
 *                                  own score, pass / fail; opens <ExamTaker>
 *   <ExamCenter mode="parent" />   exam list; each row opens the children's results
 * ========================================================================== */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { examService } from "../../../services/lmsService.js";
import { PERM } from "../../../utils/permissions.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import Modal from "../../../components/modals/Modal.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { Badge, EmptyCard, useCourseOptions, useLoad } from "../shared.jsx";
import ExamTaker from "./ExamTaker.jsx";
import { TitleCell, DateChip, Avatar } from "../../../components/common/Cells.jsx";
import { TableSkeleton } from "../../../components/forms/SearchPanel.jsx";

const passBadge = (marks, pass) => (marks === null || marks === undefined ? null
  : Number(marks) >= Number(pass) ? <Badge value="Completed">Pass</Badge> : <Badge value="Absent">Fail</Badge>);

export default function ExamCenter({ mode = "student" }) {
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const courseId = params.get("course") || "";
  const courses = useCourseOptions(false, true);
  const [rows, loading, error, reload] = useLoad(() => examService.list({ course_id: courseId, items_per_page: 200 }), [courseId]);
  const [taking, setTaking] = useState(null);
  const [results, setResults] = useState(null);

  if (taking) return <ExamTaker exam={taking} onDone={() => { setTaking(null); reload(); }} />;

  const open = rows.filter((x) => mode === "student" && x.can_take && x.my_result?.status !== "Graded");
  const others = rows.filter((x) => !open.includes(x));

  return (
    <>
      <div className="ui-filter mb-3" style={{ maxWidth: 420 }}>
        <label className="ui-filter-label">Course</label>
        <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={(v) => setParams(v ? { course: v } : {})} />
      </div>
      {error ? <ErrorCard message={error} /> : loading ? <div className="card"><TableSkeleton /></div> : !rows.length ? (
        <EmptyCard icon="fas fa-file-pen" text="No exams yet." />
      ) : (
        <>
          {open.length > 0 && (
            <>
              <h6 className="fw-bold mb-2"><i className="fas fa-bolt text-warning me-1" />Open now</h6>
              <div className="row g-3 mb-4">
                {open.map((x) => (
                  <div key={x.id} className="col-12 col-md-6 col-xl-4">
                    <div className="card h-100 ui-open-exam"><div className="card-body d-flex flex-column gap-2">
                      <TitleCell icon="fas fa-laptop-code" tone="orange" title={x.title} sub={<><span className="ui-code me-1">{x.course_code}</span>{x.course}</>} />
                      <div className="d-flex gap-2 flex-wrap small">
                        <span className="ui-count"><i className="fas fa-list-check" />{x.questions} questions</span>
                        <span className="ui-count"><i className="fas fa-star" />{x.total_marks} marks</span>
                        <span className="ui-count"><i className="far fa-clock" />{x.duration_min} min</span>
                      </div>
                      {x.instructions && <div className="small rounded p-2" style={{ background: "var(--ui-head-bg)" }}>{x.instructions}</div>}
                      {can(PERM.EXAM.take) && (
                        <button type="button" className="btn btn-warning ui-add-btn mt-auto align-self-start" onClick={() => setTaking(x)}>
                          <i className="fas fa-play me-1" />{x.my_result?.status === "In Progress" ? "Resume exam" : "Start exam"}
                        </button>
                      )}
                    </div></div>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="card"><div className="ui-table-card"><div className="ui-table-head zentro-table-bar has-title"><div className="ui-table-title-wrap"><div className="ui-table-title">All exams</div><div className="ui-table-sub">{others.length} exam{others.length === 1 ? "" : "s"}</div></div></div>
          <div className="table-responsive">
            <table className="table ui-table table-hover align-middle mb-0">
              <thead><tr className="ui-thead">
                <td>Exam</td><td className="text-center">Mode</td><td>Date</td><td className="text-center">Marks</td>
                <td className="text-center">{mode === "student" ? "My score" : "Results"}</td><td className="text-center">Status</td>
              </tr></thead>
              <tbody>
                {others.map((x) => (
                  <tr key={x.id}>
                    <td><TitleCell icon={x.mode === "Online" ? "fas fa-laptop-code" : "fas fa-pen-to-square"} name={x.course_code} title={x.title} sub={<><span className="ui-code me-1">{x.course_code}</span>{x.course}</>} /></td>
                    <td className="text-center"><Badge value={x.mode} /></td>
                    <td className="text-nowrap"><DateChip value={x.start_at} time={`${x.duration_min} min`} /></td>
                    <td className="text-center"><div className="fw-bold">{x.total_marks}</div><div className="ui-title-cell-sub">pass {x.pass_marks}</div></td>
                    <td className="text-center">
                      {mode === "student"
                        ? (x.my_result?.marks !== undefined && x.my_result?.marks !== null
                          ? <div className="d-inline-flex align-items-center gap-2"><span className="fs-6"><b>{x.my_result.marks}</b><span className="text-muted"> / {x.total_marks}</span></span>{passBadge(x.my_result.marks, x.pass_marks)}</div>
                          : <span className="small text-muted">{x.mode === "Online" && x.status === "Published" && !x.can_take ? "Opens at the exam time" : "No result yet"}</span>)
                        : <button type="button" className="ui-tool-btn" onClick={() => setResults(x)}><i className="fas fa-square-poll-vertical" /> View results</button>}
                    </td>
                    <td className="text-center"><Badge value={x.status} /></td>
                  </tr>
                ))}
                {!others.length && <tr className="ui-empty-row"><td colSpan={6}><div className="ui-empty"><i className="fas fa-inbox" /><div>Nothing else</div></div></td></tr>}
              </tbody>
            </table>
          </div>
          </div></div>
        </>
      )}
      {results && <ChildResults exam={results} onClose={() => setResults(null)} />}
    </>
  );
}

function ChildResults({ exam, onClose }) {
  const [data, loading, error] = useLoad(() => examService.results(exam.id), [exam.id], null);
  return (
    <Modal show onClose={onClose} title={`Results - ${exam.title}`} dialogClass="modal-md modal-fullscreen-sm-down">
      {error ? <ErrorCard message={error} /> : loading || !data ? <TableSkeleton rows={2} /> : (
        <table className="table ui-table ui-boxed table-hover align-middle mb-0">
          <thead><tr className="ui-thead"><td>Child</td><td className="text-center">Marks</td><td className="text-center">Result</td><td>Remarks</td></tr></thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.student_id}>
                <td><div className="d-flex align-items-center gap-2"><Avatar name={r.student} size={30} /><span className="fw-semibold">{r.student}</span></div></td>
                <td className="text-center">{r.marks !== null && r.status !== "In Progress" ? `${r.marks} / ${data.exam.total_marks}` : <span className="small text-muted">{r.status === "In Progress" ? "In progress" : "No result yet"}</span>}</td>
                <td className="text-center">{r.status === "In Progress" ? null : passBadge(r.marks, data.exam.pass_marks)}</td>
                <td className="small">{r.remarks}</td>
              </tr>
            ))}
            {!data.rows.length && <tr><td colSpan={4} className="text-center text-muted py-3">No linked child is enrolled in this course</td></tr>}
          </tbody>
        </table>
      )}
    </Modal>
  );
}
