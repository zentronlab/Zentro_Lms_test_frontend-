/* =============================================================================
 * FILE    : src/features/lms/learn/ExamTaker.jsx
 * PURPOSE : Take an online exam: POST /start (or resume) -> questions without
 *           answers + seconds left; countdown; answers kept in sessionStorage so
 *           a reload does not lose them; auto-submit at 0; POST /submit -> score.
 * ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { examService } from "../../../services/lmsService.js";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function ExamTaker({ exam, onDone }) {
  const storeKey = `lms_exam_${exam.id}`;
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState(() => { try { return JSON.parse(sessionStorage.getItem(storeKey) || "{}"); } catch { return {}; } });
  const [left, setLeft] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const sentRef = useRef(false);

  useEffect(() => {
    examService.start(exam.id)
      .then((r) => { setData(r.data); setLeft(r.data.seconds_left); })
      .catch((e) => setError(e.message));
  }, [exam.id]);

  const submit = useCallback(async () => {
    if (sentRef.current) return;
    sentRef.current = true;
    setSubmitting(true);
    try {
      const r = await examService.submit(exam.id, answersRef.current);
      sessionStorage.removeItem(storeKey);
      setResult({ ok: true, ...r.data, message: r.message });
      window.scrollTo(0, 0);
    } catch (e) {
      sentRef.current = false;
      setResult({ ok: false, message: e.message });
    } finally { setSubmitting(false); }
  }, [exam.id, storeKey]);

  useEffect(() => {
    if (left === null || result?.ok) return undefined;
    if (left <= 0) { submit(); return undefined; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, result, submit]);

  const choose = (qid, idx) => {
    const next = { ...answersRef.current, [qid]: idx };
    setAnswers(next);
    sessionStorage.setItem(storeKey, JSON.stringify(next));
  };

  if (error) return <><ErrorCard message={error} /><button type="button" className="btn btn-sm btn-secondary" onClick={onDone}><i className="fas fa-arrow-left" /> Back to exams</button></>;
  if (!data) return <div className="p-4"><i className="fas fa-circle-notch fa-spin" /> Starting exam...</div>;

  if (result?.ok) {
    const passMarks = Number(data.exam.pass_marks ?? (Number(data.exam.total_marks || 0) * 0.5));
    const passed = Number(result.marks) >= passMarks;
    return (
      <div className="card mx-auto" style={{ maxWidth: 520 }}><div className="card-body text-center py-5">
        <i className={`fas ${passed ? "fa-circle-check text-success" : "fa-circle-info text-warning"} fa-3x mb-3`} />
        <div className={`fw-semibold mb-2 ${passed ? "text-success" : "text-warning"}`}>{passed ? "Exam passed" : "Pass mark not reached"}</div>
        <h4 className="fw-bold">{data.exam.title}</h4>
        <div className="display-6 fw-bold my-3">{result.marks} / {data.exam.total_marks}</div>
        <div className="mb-1">{result.correct} of {result.questions} answers correct</div>
        {result.late && <div className="text-warning small mb-2">Submitted after the time limit</div>}
        <button type="button" className="btn btn-primary mt-3" onClick={onDone}><i className="fas fa-arrow-left" /> Back to exams</button>
      </div></div>
    );
  }

  const answered = Object.keys(answers).filter((k) => data.questions.some((q) => String(q.id) === String(k))).length;
  return (
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <div className="card mb-3 sticky-top" style={{ top: 70, zIndex: 5 }}><div className="card-body py-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div><div className="fw-bold">{data.exam.title}</div><div className="small text-muted">{data.exam.course} · {answered} / {data.questions.length} answered</div></div>
        <div className={`fs-4 fw-bold font-monospace ${left <= 60 ? "text-danger" : ""}`}><i className="far fa-clock me-1" />{fmt(Math.max(0, left))}</div>
      </div></div>
      {data.exam.instructions && <div className="alert alert-info py-2 small">{data.exam.instructions}</div>}
      {data.questions.map((q, i) => (
        <div key={q.id} className="card mb-2"><div className="card-body">
          <div className="d-flex justify-content-between mb-2">
            <div className="fw-semibold" style={{ whiteSpace: "pre-wrap" }}>{i + 1}. {q.question}</div>
            <span className="small text-muted text-nowrap ms-2">{q.marks} mark{Number(q.marks) === 1 ? "" : "s"}</span>
          </div>
          {q.options.map((o, oi) => (
            <label key={oi} className={`d-flex align-items-center gap-2 border rounded px-2 py-2 mb-1 pointer ${Number(answers[q.id]) === oi && answers[q.id] !== undefined ? "border-primary bg-primary bg-opacity-10" : ""}`}>
              <input type="radio" className="form-check-input mt-0" name={`q_${q.id}`} checked={answers[q.id] !== undefined && Number(answers[q.id]) === oi} onChange={() => choose(q.id, oi)} />
              <span>{o}</span>
            </label>
          ))}
        </div></div>
      ))}
      {result && !result.ok && <div className="alert alert-danger py-2">{result.message}</div>}
      <div className="text-center my-3">
        <button type="button" className="btn btn-success px-4" disabled={submitting}
          onClick={() => { if (answered < data.questions.length && !window.confirm(`${data.questions.length - answered} question(s) unanswered. Submit anyway?`)) return; submit(); }}>
          {submitting ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-paper-plane" />} Submit exam
        </button>
      </div>
    </div>
  );
}
