/* =============================================================================
 * FILE    : src/components/layout/Footer.jsx  (zentro_skydash_create_footer)
 * ========================================================================== */
import { appConfig } from "../../config/appConfig.js";

export default function Footer() {
  return (
    <footer className="footer d-print-none" id="zentro_skydash_divid_footer">
      <div className="d-sm-flex justify-content-between text-center text-sm-start">
        <span className="d-block d-sm-inline-block">Copyright &copy; {new Date().getFullYear()} {appConfig.FOOTER_COPYRIGHT}. All rights reserved.</span>
        {appConfig.FOOTER_COMPANY && (
          <span className="d-block d-sm-inline-block mt-1 mt-sm-0">
            Maintained by <a href={appConfig.FOOTER_COMPANY_URL} target="_blank" rel="noopener noreferrer" className="text-decoration-none">{appConfig.FOOTER_COMPANY}</a>
          </span>
        )}
      </div>
    </footer>
  );
}
