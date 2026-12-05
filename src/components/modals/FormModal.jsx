/* =============================================================================
 * FILE    : src/components/modals/FormModal.jsx
 * PURPOSE : Add / Edit / Delete pop-up forms - React version of create_lbs5_form_url +
 *           validator_lbs5_form:
 *   - Bootstrap validation ("required", maxlength, min ...) -> .was-validated
 *   - submit -> onSubmit() (an API call); while saving the button is disabled
 *   - success: the form is replaced by the server message (like before) and
 *     onSuccess() refreshes the list behind the pop-up
 *   - error  : the server message is shown above the form, which stays filled in
 *     so the user can correct it (the old form was replaced by the error and
 *     had to be opened again)
 *   - loading / loadError: while the record to edit is being fetched
 *
 *   <FormModal show title="Edit Item Category" onClose onSubmit={() => service.save(id, form)} onSuccess={q.search}>
 *     <FormField label="Code" required><input className="form-control" .../></FormField>
 *   </FormModal>
 * ========================================================================== */
import { useEffect, useRef, useState } from "react";
import Modal from "./Modal.jsx";

export default function FormModal({
  show, onClose, title, dialogClass = "modal-md modal-fullscreen-sm-down", children,
  onSubmit, onSuccess, loading = false, loadError = "",
  submitLabel = "Save", submitIcon = "fas fa-check", submitClass = "btn-success",
  cancelLabel = "Cancel", formClass = "p-1 row", hideSubmit = false,
}) {
  const [validated, setValidated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);       // { ok, message }
  const formRef = useRef(null);

  useEffect(() => { if (show) { setValidated(false); setSaving(false); setResult(null); } }, [show]);

  const submit = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form.checkValidity()) { setValidated(true); return; }
    setSaving(true); setResult(null);
    try {
      const r = await onSubmit();
      setResult({ ok: true, message: r?.message || "Saved successfully." });
      onSuccess?.(r);
    } catch (err) {
      setResult({ ok: false, message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const closeBtn = (
    <button type="button" className="btn btn-sm btn-secondary me-2 w-140p" onClick={onClose}><i className="fas fa-times" /> Close</button>
  );

  return (
    <Modal show={show} onClose={onClose} title={title} dialogClass={dialogClass}>
      {loadError ? (
        <div className="row">
          <div className="col-12 mb-2"><div className="alert alert-danger"><div className="col-12">{loadError}</div></div></div>
          <div className="col-12 mb-2 text-center pt-2">{closeBtn}</div>
        </div>
      ) : loading ? (
        <div className="m-4 p-4 text-center"><i className="fa-solid fa-circle-notch fa-spin" /> Loading...</div>
      ) : result?.ok ? (
        <div>
          <div className="col-12 alert alert-success my-2">{result.message}</div>
          <div className="text-center pt-2">{closeBtn}</div>
        </div>
      ) : (
        <form ref={formRef} className={`${formClass} lbs5-needs-validation ${validated ? "was-validated" : ""}`} noValidate onSubmit={submit}>
          {result && !result.ok && <div className="col-12"><div className="alert alert-danger py-2 mb-2">{result.message}</div></div>}
          {children}
          <div className="col-12 mb-2 text-center pt-2">
            {!hideSubmit && (
              <button className={`btn btn-sm ${submitClass} me-2 w-140p`} type="submit" disabled={saving}>
                {saving ? <i className="fas fa-circle-notch fa-spin" /> : <i className={submitIcon} />} {submitLabel}
              </button>
            )}
            <button className="btn btn-sm btn-secondary me-2 w-140p" type="button" onClick={onClose}><i className="fas fa-times" /> {cancelLabel}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}

/* one modal form row: [label (w-120p) | control]  - the liri_form "input-group" row */
export function FormField({ label, required = false, children, className = "col-12 mb-2", labelClass = "w-120p", groupClass = "input-group input-group-sm" }) {
  return (
    <div className={className}>
      <div className={groupClass}>
        <div className={`small input-group-text ${labelClass} ${required ? "required" : ""}`}>{label}</div>
        {children}
      </div>
    </div>
  );
}

/* delete confirmation ("Are you sure you want to delete this ...?") */
export function ConfirmDeleteModal({ show, onClose, title, message, onConfirm, onSuccess }) {
  return (
    <FormModal show={show} onClose={onClose} title={title} dialogClass="" formClass="p-1"
      onSubmit={onConfirm} onSuccess={onSuccess} submitLabel="Delete" submitIcon="fas fa-trash" submitClass="btn-danger">
      <div className="col-12 mb-2"><div className="col-12 mb-4">{message}</div></div>
    </FormModal>
  );
}
