/* =============================================================================
 * FILE    : src/features/people/common.jsx
 * PURPOSE : Form pieces the Students and Instructors pages share: section
 *           headings, the login-account block (email = username, password with
 *           a generator, permission group, status, dates) and a profile drawer.
 * ========================================================================== */
import { useState } from "react";
import SelectPicker from "../../components/forms/SelectPicker.jsx";
import { FormField } from "../../components/modals/FormModal.jsx";
import { STATUS_LIST, useLoad } from "../lms/shared.jsx";

export const Section = ({ icon, children }) => (
  <div className="col-12 mt-2 mb-2"><div className="ui-section-label"><i className={`${icon} me-1`} />{children}</div></div>
);

const randomPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const buf = new Uint32Array(10);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
};

/* the login account; service.groups() lists the permission groups of the role */
export function AccountFields({ id, form, set, setForm, service }) {
  const [groups] = useLoad(() => service.groups(), []);
  const [show, setShow] = useState(false);
  const groupOptions = groups.map((g) => ({ value: g.id, label: g.name }));
  return (
    <>
      <Section icon="fas fa-key">Login account</Section>
      <FormField label="Email" required className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <input type="email" className="form-control" required maxLength={256} autoComplete="off" placeholder="used as the username" value={form.email} onChange={set("email")} />
      </FormField>
      <FormField label="Password" required={id === 0} className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <>
          <input type={show ? "text" : "password"} className="form-control" required={id === 0} minLength={6} maxLength={128} autoComplete="new-password"
            placeholder={id > 0 ? "leave empty to keep" : "min. 6 characters"} value={form.pass} onChange={set("pass")} />
          <button type="button" className="btn btn-outline-secondary" title={show ? "Hide" : "Show"} onClick={() => setShow((s) => !s)}>
            <i className={`fas ${show ? "fa-eye-slash" : "fa-eye"}`} />
          </button>
          <button type="button" className="btn btn-outline-primary" title="Generate a password"
            onClick={() => { setForm((f) => ({ ...f, pass: randomPassword() })); setShow(true); }}>
            <i className="fas fa-wand-magic-sparkles" />
          </button>
        </>
      </FormField>
      {groupOptions.length > 1 && (
        <FormField label="Group" className="col-md-6 col-12 mb-2" labelClass="w-100p">
          <SelectPicker className="form-select form-select-sm" value={form.permid} options={groupOptions} onChange={set("permid")} />
        </FormField>
      )}
      <FormField label="Status" className="col-md-6 col-12 mb-2" labelClass="w-100p">
        <SelectPicker className="form-select form-select-sm" value={form.status} options={STATUS_LIST} liveSearch={false} onChange={set("status")} />
      </FormField>
    </>
  );
}

/* label / value rows of the profile drawer */
export const InfoRows = ({ rows }) => (
  <div className="ui-info-rows">
    {rows.filter(([, v]) => v !== undefined).map(([label, value, icon]) => (
      <div key={label} className="ui-info-row">
        <span className="ui-info-label">{icon && <i className={`${icon} me-1`} />}{label}</span>
        <span className="ui-info-value">{value || value === 0 ? value : <span className="text-muted">--</span>}</span>
      </div>
    ))}
  </div>
);

export const ageOf = (dob) => {
  if (!dob) return null;
  const d = new Date(`${String(dob).slice(0, 10)}T00:00:00`);
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--;
  return a;
};

export const TodayIso = () => new Date().toISOString().slice(0, 10);
