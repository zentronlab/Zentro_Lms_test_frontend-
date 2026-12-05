/* =============================================================================
 * FILE    : src/pages/authentication/ResetPasswordPage.jsx (route /reset-password)
 * PURPOSE : Set or reset a user password using the token from a welcome or
 *           forgot-password email link (?token=...).
 * ========================================================================== */
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout.jsx";
import { authService } from "../../services/authService.js";

const MIN_PASSWORD_LENGTH = 6;

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = (params.get("token") || "").trim();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [done, setDone] = useState(false);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMsg(null); };

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    if (form.password !== form.confirmPassword) {
      setMsg({ ok: false, text: "Passwords do not match." });
      return;
    }
    setBusy(true); setMsg(null);
    try {
      const r = await authService.resetPassword({ token, password: form.password, confirmPassword: form.confirmPassword });
      setMsg({ ok: true, text: r.message || "Password updated successfully. You can now log in." });
      setDone(true);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h4>Set your password</h4>
      <h6 className="fw-normal text-muted">Choose a new password for your account.</h6>
      {!token ? (
        <div className="mt-3">
          <div className="alert alert-warning">This password reset link is missing a token. Please request a new link.</div>
          <div className="d-flex justify-content-between mt-3">
            <Link to="/forgot-password" className="btn btn-primary">Request reset link</Link>
            <Link to="/login" className="btn btn-outline-secondary">Back to login</Link>
          </div>
        </div>
      ) : (
        <>
          {msg && <div className={`col-12 alert ${msg.ok ? "alert-success" : "alert-danger"} mt-3 mb-0`}>{msg.text}</div>}
          {done ? (
            <div className="my-3 d-grid gap-2">
              <Link to="/login" className="btn btn-primary btn-lg fw-semibold auth-form-btn">
                <i className="fas fa-right-to-bracket me-1" /> GO TO LOGIN
              </Link>
            </div>
          ) : (
            <form className={`pt-3 lbs5-needs-validation ${validated ? "was-validated" : ""}`} noValidate onSubmit={submit}>
              <div className="form-group mb-3">
                <label htmlFor="reset_password" className="form-label">New password</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-lock text-primary" /></span>
                  <input type={showPass ? "text" : "password"} id="reset_password" name="password"
                    className="form-control form-control-lg" placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                    minLength={MIN_PASSWORD_LENGTH} maxLength={128} autoComplete="new-password" autoFocus required
                    value={form.password} onChange={set("password")} />
                  <button className="btn btn-outline-secondary" type="button" tabIndex={-1} title="Show / hide password"
                    onClick={() => setShowPass((s) => !s)}>
                    <i className={`fas ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
                  </button>
                </div>
              </div>
              <div className="form-group mb-3">
                <label htmlFor="reset_confirm_password" className="form-label">Confirm new password</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-lock text-primary" /></span>
                  <input type={showConfirm ? "text" : "password"} id="reset_confirm_password" name="confirmPassword"
                    className="form-control form-control-lg" placeholder="Re-enter password"
                    minLength={MIN_PASSWORD_LENGTH} maxLength={128} autoComplete="new-password" required
                    value={form.confirmPassword} onChange={set("confirmPassword")} />
                  <button className="btn btn-outline-secondary" type="button" tabIndex={-1} title="Show / hide password"
                    onClick={() => setShowConfirm((s) => !s)}>
                    <i className={`fas ${showConfirm ? "fa-eye-slash" : "fa-eye"}`} />
                  </button>
                </div>
              </div>
              <div className="my-3 d-grid gap-2">
                <button type="submit" className="btn btn-primary btn-lg fw-semibold auth-form-btn" disabled={busy}>
                  {busy ? <i className="fas fa-circle-notch fa-spin me-1" /> : <i className="fas fa-key me-1" />} SET PASSWORD
                </button>
              </div>
              <div className="text-center mt-3">
                <Link to="/login" className="small text-primary text-decoration-none">
                  <i className="fas fa-arrow-left me-1" />Back to login
                </Link>
              </div>
            </form>
          )}
        </>
      )}
    </AuthLayout>
  );
}
