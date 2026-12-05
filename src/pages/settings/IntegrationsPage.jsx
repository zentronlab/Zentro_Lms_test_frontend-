/* =============================================================================
 * FILE    : src/pages/settings/IntegrationsPage.jsx   (routes /admin/integrations, /tenant/integrations)
 * PURPOSE : Meeting / classroom providers: which are configured (keys in
 *           backend/.env - only "set / missing" is shown, never the values), a
 *           Test button per provider, and who may use each one (the permission
 *           ids the Main Admin ticks per group in Settings -> Permission).
 * PERMS   : 156 Integrations : Manage
 * ========================================================================== */
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { integrationService } from "../../services/lmsService.js";
import { PageHead, useLoad } from "../../features/lms/shared.jsx";
import { PROVIDER_ICON } from "../../features/lms/audience.jsx";
import { TableSkeleton, ErrorCard } from "../../components/forms/SearchPanel.jsx";
import { PERM } from "../../utils/permissions.js";

const I = PERM.INTEGRATION;
const INFO = {
  manual: { perm: I.link, text: "Staff paste any meeting URL (Teams, Webex, an existing Meet / Zoom room...). Always available." },
  zoom: { perm: I.zoom, text: "Server-to-Server OAuth app. A Zoom meeting is created for every class; the host gets a fresh start link when joining." },
  dyte: { perm: I.dyte, text: "Cloudflare RealtimeKit meeting per class. Every person joins with an own token (host preset for staff, participant preset for learners)." },
  gmeet: { perm: I.gmeet, text: "A Google Calendar event with a Meet link is created on GOOGLE_CALENDAR_ID for every class." },
  classroom: { perm: I.classroom, text: "Courses can be created in Google Classroom and live classes posted to the course stream." },
};

export default function IntegrationsPage() {
  const [rows, loading, error, reload] = useLoad(() => integrationService.status(), []);
  const [tests, setTests] = useState({});
  const prefix = useLocation().pathname.split("/")[1];

  const test = async (key) => {
    setTests((t) => ({ ...t, [key]: { busy: true } }));
    try {
      const r = await integrationService.test(key);
      setTests((t) => ({ ...t, [key]: { ok: true, text: r.message } }));
    } catch (e) {
      setTests((t) => ({ ...t, [key]: { ok: false, text: e.message } }));
    }
  };

  return (
    <>
      <PageHead title="Integrations" subtitle="Zoom, Cloudflare RealtimeKit, Google Meet and Google Classroom"
        actions={<button type="button" className="btn btn-sm btn-outline-primary" onClick={reload}><i className="fas fa-rotate me-1" />Refresh</button>} />

      <div className="alert alert-info small d-flex gap-2 align-items-start">
        <i className="fas fa-circle-info mt-1" />
        <div>
          Keys are read from <code>backend/.env</code> (see <code>.env.example</code>) when the API starts - fill them in and restart the API.
          A provider with empty keys is hidden from the live-class form. Who may use each provider is set per group in{" "}
          <Link to={`/${prefix}/permission-groups`}>Settings &rarr; Permission</Link> (module <b>Integrations</b>).
        </div>
      </div>

      {loading ? <TableSkeleton rows={4} /> : error ? <ErrorCard message={error} /> : (
        <div className="row g-3">
          {rows.map((p) => {
            const t = tests[p.key];
            return (
              <div key={p.key} className="col-xl-4 col-md-6 col-12">
                <div className={`ui-int-card ui-prov-${p.key}`}>
                  <div className="ui-int-head">
                    <span className="ui-int-logo"><i className={PROVIDER_ICON[p.key]} /></span>
                    <div className="min-w-0">
                      <div className="fw-bold">{p.label}</div>
                      <div className="small text-muted">permission #{INFO[p.key]?.perm}</div>
                    </div>
                    <span className={`badge-status ms-auto ${p.configured ? "ok" : "alarm"}`}>{p.configured ? "Configured" : "Not configured"}</span>
                  </div>
                  <div className="small text-muted">{INFO[p.key]?.text}</div>
                  {p.keys.length > 0 && (
                    <div className="ui-int-keys">
                      {p.keys.map((k) => <code key={k.name} className={k.set ? "set" : "miss"} title={k.set ? "set" : "missing"}><i className={`fas ${k.set ? "fa-check" : "fa-xmark"} me-1`} />{k.name}</code>)}
                    </div>
                  )}
                  {p.key !== "manual" && (
                    <div className="mt-auto d-flex align-items-center gap-2 flex-wrap">
                      <button type="button" className="btn btn-sm btn-outline-primary" disabled={!p.configured || t?.busy} onClick={() => test(p.key)}>
                        {t?.busy ? <i className="fas fa-circle-notch fa-spin me-1" /> : <i className="fas fa-plug-circle-check me-1" />}Test connection
                      </button>
                      {t && !t.busy && <span className={`small ${t.ok ? "text-success" : "text-danger"}`}><i className={`fas ${t.ok ? "fa-circle-check" : "fa-circle-exclamation"} me-1`} />{t.text}</span>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
