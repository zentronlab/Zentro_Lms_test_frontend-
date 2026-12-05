/* =============================================================================
 * FILE    : src/pages/authentication/LoginPage.jsx   (route /login)
 * PURPOSE : Sign-in screen with Password login, Email OTP login, and inline
 *           Forgot Password flow.
 * ========================================================================== */
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout.jsx";
import { appConfig } from "../../config/appConfig.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { authService } from "../../services/authService.js";

export default function LoginPage() {
  const { user, login, loginWithOtp, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from && location.state.from !== "/login" ? location.state.from : "/";

  const [mode, setMode] = useState("password"); // "password" | "otp" | "forgot"
  const [form, setForm] = useState({ username: "", password: "", otp: "", keep: false });
  const [challengeToken, setChallengeToken] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [show, setShow] = useState(false);
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);     // { ok, text }

  if (user && !busy) return <Navigate to={from} replace />;

  const switchMode = (next) => {
    setMode(next);
    setValidated(false);
    setMsg(null);
    if (next !== "otp") { setOtpSent(false); setChallengeToken(""); }
  };

  const set = (k) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await login(form.username.trim(), form.password, form.keep);
      setMsg({ ok: true, text: r.message || "Logged In." });
      setTimeout(() => navigate(from, { replace: true }), 100);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
      setBusy(false);
    }
  };

  const sendOtp = async () => {
    setBusy(true); setMsg(null);
    try {
      const r = await authService.requestOtp(form.username.trim());
      setChallengeToken(r.data?.challengeToken || "");
      setOtpSent(true);
      setValidated(false);
      setMsg({ ok: true, text: r.message || "Verification code sent to your email." });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const submitOtp = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    if (!otpSent) { await sendOtp(); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await loginWithOtp(challengeToken, form.otp.trim(), form.keep);
      setMsg({ ok: true, text: r.message || "Logged In." });
      setTimeout(() => navigate(from, { replace: true }), 100);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
      setBusy(false);
    }
  };

  const submitForgot = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { setValidated(true); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await authService.forgotPassword(form.username.trim());
      setMsg({ ok: true, text: r.message || "If an account with that email exists, a password reset link has been sent." });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const heading = mode === "forgot"
    ? { title: "Forgot password", sub: "Enter your email address to receive a password reset link." }
    : { title: appConfig.LOGIN_WELCOME, sub: appConfig.LOGIN_SUBTITLE };

  return (
    <AuthLayout>
      <h4>{heading.title}</h4>
      <h6 className="fw-normal text-muted">{heading.sub}</h6>

      {mode !== "forgot" && (
        <div className="ui-seg mt-3">
          <button type="button" className={mode === "password" ? "on" : ""} onClick={() => switchMode("password")}>
            <i className="fas fa-lock" />Password
          </button>
          <button type="button" className={mode === "otp" ? "on" : ""} onClick={() => switchMode("otp")}>
            <i className="fas fa-shield-halved" />Email OTP
          </button>
        </div>
      )}

      {notice && !msg && <div className="col-12 alert alert-warning mt-3 mb-0">{notice}</div>}
      {msg && <div className={`col-12 alert ${msg.ok ? "alert-success" : "alert-danger"} mt-3 mb-0`}>{msg.text}</div>}

      {mode === "password" && (
        <form className={`pt-3 lbs5-needs-validation ${validated ? "was-validated" : ""}`} id="login_form_div" noValidate onSubmit={submitPassword}>
          <div className="form-group mb-3">
            <label htmlFor="login_username" className="form-label">Username</label>
            <div className="input-group">
              <span className="input-group-text"><i className="fas fa-user text-primary" /></span>
              <input type="text" name="username" className="form-control form-control-lg" id="login_username" placeholder="Username / email"
                autoComplete="username" autoFocus required value={form.username} onChange={set("username")} />
            </div>
          </div>
          <div className="form-group mb-2">
            <label htmlFor="login_password" className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text"><i className="fas fa-lock text-primary" /></span>
              <input type={show ? "text" : "password"} name="password" className="form-control form-control-lg" id="login_password" placeholder="Password"
                autoComplete="current-password" required value={form.password} onChange={set("password")} />
              <button className="btn btn-outline-secondary" type="button" tabIndex={-1} title="Show / hide password" onClick={() => setShow((s) => !s)}>
                <i className={`fas ${show ? "fa-eye-slash" : "fa-eye"}`} />
              </button>
            </div>
          </div>
          <div className="my-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="form-check">
              <label className="form-check-label text-muted">
                <input type="checkbox" className="form-check-input" name="keep" checked={form.keep} onChange={set("keep")} /> Keep me signed in
              </label>
            </div>
            <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={() => switchMode("forgot")}>
              Forgot password?
            </button>
          </div>
          <div className="my-3 d-grid gap-2">
            <button type="submit" className="btn btn-primary btn-lg fw-semibold auth-form-btn" disabled={busy}>
              {busy ? <i className="fas fa-circle-notch fa-spin me-1" /> : <i className="fas fa-right-to-bracket me-1" />} LOGIN
            </button>
          </div>
        </form>
      )}

      {mode === "otp" && (
        <form className={`pt-3 lbs5-needs-validation ${validated ? "was-validated" : ""}`} noValidate onSubmit={submitOtp}>
          <div className="form-group mb-3">
            <label htmlFor="otp_username" className="form-label">Username / Email</label>
            <div className="input-group">
              <span className="input-group-text"><i className="fas fa-envelope text-primary" /></span>
              <input type="text" name="username" className="form-control form-control-lg" id="otp_username" placeholder="Username / email"
                autoComplete="email" autoFocus required readOnly={otpSent} value={form.username} onChange={set("username")} />
            </div>
          </div>
          {otpSent && (
            <>
              <div className="form-group mb-2">
                <label htmlFor="login_otp" className="form-label">One-Time Password (OTP)</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-key text-primary" /></span>
                  <input type="text" inputMode="numeric" name="otp" className="form-control form-control-lg" id="login_otp"
                    placeholder="Enter 6-digit code" maxLength={6} autoComplete="one-time-code" autoFocus required
                    value={form.otp} onChange={set("otp")} />
                </div>
              </div>
              <div className="my-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div className="form-check">
                  <label className="form-check-label text-muted">
                    <input type="checkbox" className="form-check-input" name="keep" checked={form.keep} onChange={set("keep")} /> Keep me signed in
                  </label>
                </div>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" disabled={busy} onClick={sendOtp}>
                    Resend OTP
                  </button>
                  <button type="button" className="btn btn-link btn-sm p-0 text-secondary text-decoration-none" disabled={busy}
                    onClick={() => { setOtpSent(false); setChallengeToken(""); setForm((f) => ({ ...f, otp: "" })); setMsg(null); }}>
                    Change email
                  </button>
                </div>
              </div>
            </>
          )}
          <div className="my-3 d-grid gap-2">
            <button type="submit" className="btn btn-primary btn-lg fw-semibold auth-form-btn" disabled={busy}>
              {busy
                ? <i className="fas fa-circle-notch fa-spin me-1" />
                : <i className={`fas ${otpSent ? "fa-right-to-bracket" : "fa-paper-plane"} me-1`} />}
              {otpSent ? "VERIFY & LOGIN" : "SEND OTP"}
            </button>
          </div>
          <div className="text-center mt-2">
            <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={() => switchMode("forgot")}>
              Forgot password?
            </button>
          </div>
        </form>
      )}

      {mode === "forgot" && (
        <form className={`pt-3 lbs5-needs-validation ${validated ? "was-validated" : ""}`} noValidate onSubmit={submitForgot}>
          <div className="form-group mb-3">
            <label htmlFor="forgot_inline_email" className="form-label">Username / Email</label>
            <div className="input-group">
              <span className="input-group-text"><i className="fas fa-envelope text-primary" /></span>
              <input type="text" name="username" className="form-control form-control-lg" id="forgot_inline_email"
                placeholder="Username / email" autoComplete="email" autoFocus required value={form.username} onChange={set("username")} />
            </div>
          </div>
          <div className="my-3 d-grid gap-2">
            <button type="submit" className="btn btn-primary btn-lg fw-semibold auth-form-btn" disabled={busy}>
              {busy ? <i className="fas fa-circle-notch fa-spin me-1" /> : <i className="fas fa-paper-plane me-1" />} SEND RESET LINK
            </button>
          </div>
          <div className="text-center mt-3">
            <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={() => switchMode("password")}>
              <i className="fas fa-arrow-left me-1" />Back to login
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
