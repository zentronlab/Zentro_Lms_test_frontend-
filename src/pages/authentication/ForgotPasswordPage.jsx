/* =============================================================================
 * FILE    : src/pages/authentication/ForgotPasswordPage.jsx (route /forgot-password)
 * PURPOSE : Request a password reset link by email / username.
 * ========================================================================== */
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { authService } from "../../services/authService.js";

export default function ForgotPasswordPage() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await authService.forgotPassword(email.trim());
      setMsg({ ok: true, text: r.message || "If an account with that email exists, a password reset link has been sent." });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h4>Forgot password</h4>
      <h6 className="fw-normal text-muted">Enter your email address to receive a password reset link.</h6>
      {msg && <div className={`col-12 alert ${msg.ok ? "alert-success" : "alert-danger"} mt-3 mb-0`}>{msg.text}</div>}
      <form className={`pt-3 lbs5-needs-validation ${validated ? "was-validated" : ""}`} noValidate onSubmit={submit}>
        <div className="form-group mb-3">
          <label htmlFor="forgot_email" className="form-label">Username / Email</label>
          <div className="input-group">
            <span className="input-group-text"><i className="fas fa-envelope text-primary" /></span>
            <input type="text" id="forgot_email" name="email" className="form-control form-control-lg"
              placeholder="Username / email" autoComplete="email" autoFocus required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="my-3 d-grid gap-2">
          <button type="submit" className="btn btn-primary btn-lg fw-semibold auth-form-btn" disabled={busy}>
            {busy ? <i className="fas fa-circle-notch fa-spin me-1" /> : <i className="fas fa-paper-plane me-1" />} SEND RESET LINK
          </button>
        </div>
        <div className="text-center mt-3">
          <Link to="/login" className="small text-primary text-decoration-none">
            <i className="fas fa-arrow-left me-1" />Back to login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
