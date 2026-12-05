/* =============================================================================
 * FILE    : src/pages/NotFoundPage.jsx  (404.html)
 * ========================================================================== */
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { appConfig } from "../config/appConfig.js";

export default function NotFoundPage() {
  useEffect(() => { document.title = `404 - Page not found | ${appConfig.APP_NAME}`; }, []);
  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
      <div className="app-panel text-center p-5 m-3" style={{ maxWidth: 460 }}>
        <div className="display-4 fw-bold text-primary mb-2">404</div>
        <h4 className="mb-2">Page not found</h4>
        <p className="text-muted mb-4">The page you are looking for does not exist or was moved.</p>
        <Link to="/" className="btn btn-primary"><i className="fas fa-house me-1" /> Go to home</Link>
      </div>
    </div>
  );
}
