/* =============================================================================
 * FILE    : src/features/lms/learn/LessonViewer.jsx
 * PURPOSE : Read lessons course by course: course picker, lesson list on the
 *           left, lesson (video + content + resource) on the right, previous /
 *           next. Used by the student (and parent, when allowed) lesson pages.
 *   <LessonViewer initialCourse={id} />       <LessonContent lesson={row} />
 * ========================================================================== */
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { lessonService } from "../../../services/lmsService.js";
import SelectPicker from "../../../components/forms/SelectPicker.jsx";
import { ErrorCard } from "../../../components/forms/SearchPanel.jsx";
import { EmptyCard, embedUrl, useCourseOptions, useLoad } from "../shared.jsx";

export function LessonContent({ lesson }) {
  const embed = embedUrl(lesson.video_url);
  return (
    <div>
      {embed ? (
        <div className="ratio ratio-16x9 mb-3 rounded overflow-hidden bg-dark">
          <iframe src={embed} title={lesson.title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        </div>
      ) : lesson.video_url ? (
        <a className="btn btn-sm btn-outline-danger mb-3" href={lesson.video_url} target="_blank" rel="noopener noreferrer"><i className="fas fa-circle-play me-1" />Watch video</a>
      ) : null}
      {lesson.content
        ? String(lesson.content).split(/\n\s*\n/).map((p, i) => <p key={i} style={{ whiteSpace: "pre-wrap" }}>{p}</p>)
        : <p className="text-muted">No written content for this lesson.</p>}
      {lesson.resource_url && (
        <a className="btn btn-sm btn-outline-secondary" href={lesson.resource_url} target="_blank" rel="noopener noreferrer"><i className="fas fa-paperclip me-1" />Open resource</a>
      )}
    </div>
  );
}

export default function LessonViewer() {
  const [params, setParams] = useSearchParams();
  const courses = useCourseOptions(false);
  const courseId = params.get("course") || (courses[0] ? String(courses[0].value) : "");
  const [rows, loading, error] = useLoad(() => (courseId ? lessonService.list({ course_id: courseId, items_per_page: 500 }) : Promise.resolve({ data: [] })), [courseId]);
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [courseId]);

  if (!courses.length) return <EmptyCard icon="fas fa-book" text="No courses yet. Lessons appear here once you are enrolled in a course." />;
  const lesson = rows[idx];

  return (
    <div className="row g-3">
      <div className="col-12">
        <div className="input-group input-group-sm" style={{ maxWidth: 520 }}>
          <div className="input-group-text">Course</div>
          <SelectPicker className="form-select form-select-sm" value={courseId} options={courses} onChange={(v) => setParams({ course: v })} />
        </div>
      </div>
      {error ? <div className="col-12"><ErrorCard message={error} /></div> : loading ? <div className="col-12 p-3"><i className="fas fa-circle-notch fa-spin" /> Loading...</div> : !rows.length ? (
        <div className="col-12"><EmptyCard icon="fas fa-book-open" text="This course has no lessons yet." /></div>
      ) : (
        <>
          <div className="col-12 col-lg-4">
            <div className="card"><div className="card-body p-2">
              <div className="list-group list-group-flush">
                {rows.map((l, i) => (
                  <button key={l.id} type="button" className={`list-group-item list-group-item-action d-flex gap-2 align-items-start ${i === idx ? "active" : ""}`} onClick={() => setIdx(i)}>
                    <span className="badge bg-secondary">{l.sort_order}</span>
                    <span className="flex-grow-1 text-start">{l.title}{l.duration_min ? <div className="small opacity-75">{l.duration_min} min</div> : null}</span>
                    {l.video_url && <i className="fas fa-circle-play" />}
                  </button>
                ))}
              </div>
            </div></div>
          </div>
          <div className="col-12 col-lg-8">
            <div className="card"><div className="card-body">
              <div className="small text-muted mb-1">Lesson {idx + 1} of {rows.length}</div>
              <h5 className="fw-bold mb-3">{lesson.title}</h5>
              <LessonContent lesson={lesson} />
              <div className="d-flex justify-content-between mt-4 border-top pt-3">
                <button type="button" className="btn btn-sm btn-outline-secondary" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><i className="fas fa-arrow-left" /> Previous</button>
                <button type="button" className="btn btn-sm btn-primary" disabled={idx >= rows.length - 1} onClick={() => setIdx(idx + 1)}>Next <i className="fas fa-arrow-right" /></button>
              </div>
            </div></div>
          </div>
        </>
      )}
    </div>
  );
}
