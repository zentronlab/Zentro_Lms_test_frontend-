/* =============================================================================
 * FILE    : src/components/common/Loader.jsx  - "Loading..." placeholders
 * ========================================================================== */
export default function Loader({ text = "Loading...", className = "text-center text-muted py-5" }) {
  return <div className={className}><i className="fas fa-circle-notch fa-spin me-2" />{text}</div>;
}
