/* =============================================================================
 * FILE    : src/features/lms/audience.jsx
 * PURPOSE : Pieces the live class / exam forms share.
 *   <AudiencePicker courseId form setForm />  whole course | batches | students
 *   <ProviderPicker providers value onChange />  Paste link | Zoom | Dyte | Google Meet
 *   <AudienceChip row />                         list cell: "Whole course" / batch names / "3 students"
 *   useProviders()                               GET /api/integrations (allowed + configured)
 * The API checks everything again (audience must be in the course, the
 * provider must be allowed for the user's group and configured in .env).
 * ========================================================================== */
import { useMemo } from "react";
import { batchService, courseService, integrationService } from "../../services/lmsService.js";
import { useLoad } from "./shared.jsx";

export const AUDIENCE = [
  { value: "course", label: "Whole course", icon: "fas fa-users", hint: "every enrolled student" },
  { value: "batches", label: "Batches", icon: "fas fa-layer-group", hint: "students of chosen batches" },
  { value: "students", label: "Students", icon: "fas fa-user-check", hint: "hand-picked students" },
];

export const audienceForm = (d = {}) => ({
  audience: d.audience || "course",
  batch_ids: (d.batch_ids || []).map(Number),
  student_ids: (d.student_ids || []).map(Number),
});

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function AudiencePicker({ courseId, form, setForm }) {
  const [batches, bLoading] = useLoad(() => (courseId ? batchService.options(courseId) : Promise.resolve({ data: [] })), [courseId]);
  const [students, sLoading] = useLoad(
    () => (courseId && form.audience === "students" ? courseService.students(courseId) : Promise.resolve({ data: [] })),
    [courseId, form.audience === "students"]);
  const active = useMemo(() => students.filter((s) => s.status === "Active"), [students]);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="col-12 mb-2">
      <div className="ui-section-label">Who is it for?</div>
      <div className="ui-seg mb-2">
        {AUDIENCE.map((a) => (
          <button key={a.value} type="button" className={form.audience === a.value ? "on" : ""} title={a.hint}
            onClick={() => set({ audience: a.value })} disabled={!courseId && a.value !== "course"}>
            <i className={a.icon} />{a.label}
          </button>
        ))}
      </div>

      {form.audience === "batches" && (
        <div className="ui-aud-box">
          {bLoading ? <span className="text-muted small"><i className="fas fa-circle-notch fa-spin me-1" />Loading batches...</span>
            : !batches.length ? <span className="text-muted small">This course has no batches yet - create them under Batches.</span>
            : (
              <div className="d-flex flex-wrap gap-2">
                {batches.map((b) => {
                  const on = form.batch_ids.includes(Number(b.id));
                  return (
                    <button key={b.id} type="button" className={`ui-perm-toggle${on ? " on" : ""}`} onClick={() => set({ batch_ids: toggle(form.batch_ids, Number(b.id)) })}>
                      <i className={on ? "fas fa-check" : "fas fa-plus"} />{b.name}
                      <span className="opacity-75">({b.students})</span>
                    </button>
                  );
                })}
              </div>
            )}
          {form.audience === "batches" && !form.batch_ids.length && batches.length > 0 && <div className="small text-danger mt-2">Choose at least one batch.</div>}
        </div>
      )}

      {form.audience === "students" && (
        <div className="ui-aud-box">
          {sLoading ? <span className="text-muted small"><i className="fas fa-circle-notch fa-spin me-1" />Loading students...</span>
            : !active.length ? <span className="text-muted small">No students are enrolled in this course.</span>
            : (
              <>
                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="text-muted">{form.student_ids.length} of {active.length} selected</span>
                  <span>
                    <button type="button" className="ui-perm-all" onClick={() => set({ student_ids: active.map((s) => Number(s.id)) })}>All</button>
                    <button type="button" className="ui-perm-all" onClick={() => set({ student_ids: [] })}>None</button>
                  </span>
                </div>
                <div className="ui-check-list">
                  {active.map((s) => {
                    const on = form.student_ids.includes(Number(s.id));
                    return (
                      <label key={s.id} className={`ui-check-row${on ? " on" : ""}`}>
                        <input type="checkbox" className="form-check-input m-0" checked={on} onChange={() => set({ student_ids: toggle(form.student_ids, Number(s.id)) })} />
                        <span className="fw-semibold small">{s.name}</span>
                        <span className="text-muted small ms-auto text-truncate">{s.email}</span>
                      </label>
                    );
                  })}
                </div>
              </>
            )}
        </div>
      )}
    </div>
  );
}

export function AudienceChip({ row }) {
  if (row.audience === "batches") {
    return <span className="ui-aud-chip batches" title={row.batch_names || ""}><i className="fas fa-layer-group" />{row.batch_names || "Batches"}</span>;
  }
  if (row.audience === "students") {
    return <span className="ui-aud-chip students"><i className="fas fa-user-check" />{row.audience_count} student{Number(row.audience_count) === 1 ? "" : "s"}</span>;
  }
  return <span className="ui-aud-chip course"><i className="fas fa-users" />Whole course</span>;
}

/* ------------------------------------------------------------------ providers */
export const PROVIDER_LABEL = { manual: "Meeting link", zoom: "Zoom", dyte: "Cloudflare RealtimeKit", gmeet: "Google Meet", classroom: "Google Classroom" };
export const PROVIDER_ICON = { manual: "fas fa-link", zoom: "fas fa-video", dyte: "fas fa-people-group", gmeet: "fab fa-google", classroom: "fas fa-chalkboard" };

export function useProviders() {
  const [rows, loading] = useLoad(() => integrationService.available(), []);
  const byKey = Object.fromEntries(rows.map((p) => [p.key, p]));
  return { rows, byKey, loading, usable: (k) => !!(byKey[k]?.allowed && byKey[k]?.configured) };
}

/* current = the provider the class already uses (always shown so it can stay) */
export function ProviderPicker({ providers, value, onChange, current }) {
  const list = providers.rows.filter((p) => p.key !== "classroom" && (p.key === current || (p.allowed && p.configured)));
  if (providers.loading) return <div className="text-muted small"><i className="fas fa-circle-notch fa-spin me-1" />Loading providers...</div>;
  const autoCount = list.filter((p) => p.key !== "manual").length;
  return (
    <>
    {!autoCount && (
      <div className="small text-muted mb-2"><i className="fas fa-circle-info me-1" />
        Zoom, Cloudflare RealtimeKit and Google Meet appear here once their keys are set in backend/.env and your group may use them.
      </div>
    )}
    <div className="ui-prov-pick">
      {/* "no link yet" is always possible (link added later) */}
      {!list.some((p) => p.key === "manual") && (
        <button type="button" className={`ui-role-opt ui-prov-manual${value === "manual" ? " on" : ""}`} onClick={() => onChange("manual")}>
          <i className="fas fa-clock" />Link later<small>no meeting yet</small>
        </button>
      )}
      {list.map((p) => (
        <button key={p.key} type="button" className={`ui-role-opt ui-prov-${p.key}${value === p.key ? " on" : ""}`} onClick={() => onChange(p.key)}>
          <i className={PROVIDER_ICON[p.key]} />{p.key === "manual" ? "Paste link" : p.label}
          <small>{p.key === "manual" ? "any meeting URL" : "created automatically"}</small>
        </button>
      ))}
    </div>
    </>
  );
}
