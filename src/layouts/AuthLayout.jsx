/* =============================================================================
 * FILE    : src/layouts/AuthLayout.jsx
 * PURPOSE : Full-page layout of the login screen (login.html): form column +
 *           image panel with hero text (hidden below 992px).
 * ========================================================================== */

// ;;
import { GraduationCap, Moon, Sun } from "lucide-react";
import { appConfig } from "../config/appConfig.js";
import { useTheme } from "../context/ThemeContext.jsx";

export default function AuthLayout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const year = new Date().getFullYear();
  return (
    <div className="container-scroller">
      <div className="container-fluid page-body-wrapper full-page-wrapper">
        <div className="content-wrapper d-flex align-items-stretch auth auth-img-bg p-0">
          <div className="row flex-grow g-0 w-100">
            <div className="col-lg-6 d-flex align-items-center justify-content-center auth-form-col">
              <div className="auth-shell">
                <div className="auth-mobile-hero d-lg-none" style={{ backgroundImage: `url('${appConfig.APP_LOGIN_BG}')` }}>
                  <div className="auth-mobile-hero-body">
                    <span className="auth-mobile-pill d-inline-flex align-items-center gap-1"><GraduationCap size={14} />{appConfig.APP_NAME}</span>
                    {appConfig.LOGIN_HERO_TITLE && <h5>{appConfig.LOGIN_HERO_TITLE}</h5>}
                    {appConfig.LOGIN_HERO_TAGS.length > 0 && (
                      <div className="login-hero-tags">
                        {appConfig.LOGIN_HERO_TAGS.map((t) => <span key={t}>{t}</span>)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="auth-card">
                  <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom auth-card-head">
                    <div className="brand-logo mb-0"><img src={appConfig.APP_LOGO_WIDE} alt={appConfig.APP_NAME} /></div>
                    <button type="button" className="app-topbar-btn" onClick={toggleTheme} title="Switch light / dark theme">
                      {theme === "dark" ? <Sun size={17} strokeWidth={1.85} /> : <Moon size={17} strokeWidth={1.85} />}
                    </button>
                  </div>
                  {children}
                </div>

                <div className="auth-mobile-copy d-lg-none">
                  Copyright &copy; {year} {appConfig.FOOTER_COPYRIGHT}. All rights reserved.
                </div>
              </div>
            </div>
            <div className="col-lg-6 login-half-bg d-none d-lg-flex flex-row" style={{ backgroundImage: `url('${appConfig.APP_LOGIN_BG}')` }}>
              <div className="login-hero">
                <h3>{appConfig.LOGIN_HERO_TITLE}</h3>
                <p>{appConfig.LOGIN_HERO_TEXT}</p>
                <div className="login-hero-tags">
                  {appConfig.LOGIN_HERO_TAGS.map((t) => <span key={t}>{t}</span>)}
                </div>
                <div className="login-copyright">Copyright &copy; {year} {appConfig.FOOTER_COPYRIGHT}. All rights reserved.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
