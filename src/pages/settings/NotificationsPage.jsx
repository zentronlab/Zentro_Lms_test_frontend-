/* =============================================================================
 * FILE    : src/pages/settings/NotificationsPage.jsx   (route /notifications)
 * PURPOSE : Full notifications feed with unread filter, module filter, mark
 *           read / mark all read, and delete / clear (permission 192).
 * PERMS   : 191 View, 192 Manage (delete / clear)
 * ========================================================================== */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useListQuery } from "../../hooks/useListQuery.js";
import { notificationService } from "../../services/notificationService.js";
import { NOTIFICATIONS_REFRESH_EVENT } from "../../services/api.js";
import { PERM } from "../../utils/permissions.js";
import { metaOf, NOTIF_MODULE, resolveNotifPath, timeAgo } from "../../utils/notifications.js";
import { PageHead } from "../../features/lms/shared.jsx";
import { ErrorCard, TableSkeleton } from "../../components/forms/SearchPanel.jsx";
import SelectPicker from "../../components/forms/SelectPicker.jsx";

const MODULE_OPTIONS = [
  { value: "", label: "All modules" },
  ...Object.entries(NOTIF_MODULE).map(([value, m]) => ({ value, label: m.label })),
];

export default function NotificationsPage() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const canManage = can(PERM.NOTIFICATION.manage);
  const q = useListQuery(notificationService.list, { unread_only: "", module: "", items_per_page: 20 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onRefresh = () => q.search();
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
  }, [q]);

  const unread = Number(q.meta?.unread || 0);
  const pagination = q.pagination || { page: 1, totalPages: 1, total: 0 };

  const emitRefresh = () => window.dispatchEvent(new CustomEvent(NOTIFICATIONS_REFRESH_EVENT));

  const markRead = async (n, openLink = false) => {
    if (!n.is_read) {
      try { await notificationService.markRead(n.id); emitRefresh(); q.search(); } catch { /* ignore */ }
    }
    if (openLink) {
      const target = resolveNotifPath(n.link, user, can);
      if (target) navigate(target);
    }
  };

  const markAllRead = async () => {
    setBusy(true);
    try { await notificationService.markAllRead(); emitRefresh(); q.search(); } finally { setBusy(false); }
  };

  const removeOne = async (id) => {
    setBusy(true);
    try { await notificationService.remove(id); emitRefresh(); q.search(); } finally { setBusy(false); }
  };

  const clearAll = async () => {
    setBusy(true);
    try { await notificationService.clearAll(); emitRefresh(); q.search(1); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHead
        title="Notifications"
        subtitle={unread ? `${unread} unread platform update(s)` : "All caught up"}
        actions={(
          <div className="d-flex gap-2 flex-wrap">
            {unread > 0 && (
              <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy} onClick={markAllRead}>
                <i className="fas fa-check-double me-1" />Mark all read
              </button>
            )}
            {canManage && q.rows.length > 0 && (
              <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={clearAll}>
                <i className="fas fa-trash-can me-1" />Clear all
              </button>
            )}
          </div>
        )}
      />

      <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-3">
        <div className="ui-seg">
          <button type="button" className={q.filters.unread_only === "" ? "on" : ""} onClick={() => q.setFilter("unread_only", "")}>
            <i className="fas fa-bell" />All
          </button>
          <button type="button" className={q.filters.unread_only === "1" ? "on" : ""} onClick={() => q.setFilter("unread_only", "1")}>
            <i className="fas fa-circle-dot" />Unread{unread > 0 ? ` (${unread})` : ""}
          </button>
        </div>
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 210 }}>
          <SelectPicker className="form-select form-select-sm" value={q.filters.module} options={MODULE_OPTIONS}
            onChange={(v) => q.setFilter("module", v)} />
          <button type="button" className="ui-tool-btn" title="Refresh" onClick={() => q.search()}>
            <i className="fas fa-rotate" />
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body p-0">
          {q.loading && !q.data ? <TableSkeleton rows={5} /> : q.error ? <ErrorCard message={q.error} /> : !q.rows.length ? (
            <div className="ui-empty">
              <i className="fas fa-bell-slash" />
              <div>No notifications to show.</div>
            </div>
          ) : (
            <div className="ui-notif-list">
              {q.rows.map((n) => {
                const m = metaOf(n.module);
                const target = resolveNotifPath(n.link, user, can);
                return (
                  <div key={n.id} className={`ui-notif-row${n.is_read ? "" : " unread"}`}>
                    <span className={`ui-icon-tile tone-${m.tone}`}><i className={m.icon} /></span>
                    <div className="min-w-0 flex-grow-1">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-semibold">{n.title}</span>
                        {!n.is_read && <span className="badge bg-primary-subtle text-primary rounded-pill">New</span>}
                        <span className="ui-mod-chip">{m.label}</span>
                      </div>
                      <div className="small text-muted mt-1">{n.message}</div>
                      <div className="small text-muted mt-1" style={{ fontSize: ".74rem" }}>
                        {timeAgo(n.adon)} {n.adon ? `(${String(n.adon).slice(0, 16)})` : ""}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-1 flex-shrink-0">
                      {target && (
                        <button type="button" className="ui-tool-btn" title="Open" onClick={() => markRead(n, true)}>
                          <i className="fas fa-arrow-up-right-from-square" /><span>Open</span>
                        </button>
                      )}
                      {!n.is_read && (
                        <button type="button" className="ui-tool-btn" title="Mark as read" onClick={() => markRead(n, false)}>
                          <i className="fas fa-check" />
                        </button>
                      )}
                      {canManage && (
                        <button type="button" className="ui-tool-btn text-danger" title="Delete" disabled={busy} onClick={() => removeOne(n.id)}>
                          <i className="fas fa-trash-can" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="ui-table-foot">
              <div className="ui-table-range">Page <b>{pagination.page}</b> of <b>{pagination.totalPages}</b> ({pagination.total} total)</div>
              <div className="ui-pager">
                <button type="button" className="ui-tool-btn" disabled={pagination.page <= 1} onClick={() => q.search(pagination.page - 1)}>
                  <i className="fas fa-chevron-left" />
                </button>
                <button type="button" className="ui-tool-btn" disabled={pagination.page >= pagination.totalPages} onClick={() => q.search(pagination.page + 1)}>
                  <i className="fas fa-chevron-right" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
