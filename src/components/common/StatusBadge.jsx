/* =============================================================================
 * FILE    : src/components/common/StatusBadge.jsx
 *   <StatusBadge status="Active" />  -> <span class="badge-status ok">Active</span>
 *   <StatusBadge kind="danger">LOW</StatusBadge>
 * ========================================================================== */
export default function StatusBadge({ status, kind, children, icon }) {
  const k = kind || (status === "Active" ? "ok" : "warn");
  return <span className={`badge-status ${k}`}>{icon && <i className={`${icon} me-1`} />}{children ?? status}</span>;
}
