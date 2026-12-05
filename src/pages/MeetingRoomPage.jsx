/* =============================================================================
 * FILE    : src/pages/MeetingRoomPage.jsx   (route /meeting)
 * PURPOSE : Built-in Cloudflare RealtimeKit room for live classes.
 *           Opened by JoinButton with ?authToken=<token>&title=<title>.
 * ========================================================================== */
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { RealtimeKitProvider, useRealtimeKitClient } from "@cloudflare/realtimekit-react";
import { RtkMeeting } from "@cloudflare/realtimekit-react-ui";
import Loader from "../components/common/Loader.jsx";

export default function MeetingRoomPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [meeting, initMeeting] = useRealtimeKitClient();
  const [error, setError] = useState("");
  const startedRef = useRef(false);

  const rawToken = params.get("authToken") || "";
  const title = params.get("title") || "Live Class";

  useEffect(() => {
    document.title = `${title} - Live Class`;
  }, [title]);

  useEffect(() => {
    if (startedRef.current) return;
    if (!rawToken) {
      setError("Missing meeting token. Please join this class from the Live Classes page.");
      return;
    }
    startedRef.current = true;
    const clean = new URL(window.location.href);
    clean.searchParams.delete("authToken");
    window.history.replaceState({}, "", clean.pathname + clean.search);

    initMeeting({
      authToken: rawToken,
      defaults: { audio: true, video: true },
    }).catch((err) => {
      setError(err?.message || "Could not connect to the meeting.");
    });
  }, [rawToken, initMeeting]);

  if (error) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 p-3">
        <div className="card shadow-sm" style={{ maxWidth: 460, width: "100%" }}>
          <div className="card-body text-center p-4">
            <i className="fas fa-video-slash fa-2x text-danger mb-3" />
            <h5 className="mb-2">Unable to join meeting</h5>
            <p className="text-muted small mb-3">{error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate("/home")}>
              Back to LMS
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100">
        <Loader />
      </div>
    );
  }

  return (
    <RealtimeKitProvider value={meeting}>
      <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
        <RtkMeeting showSetupScreen meeting={meeting} />
      </div>
    </RealtimeKitProvider>
  );
}
