/* =============================================================================
 * FILE    : src/components/layout/TopBar.jsx
 * PURPOSE : Top bar (liri_skydash_create_menu_top):
 *   logo | menu toggle | page title ...... right logo | clock | theme | bell | colour & density | user | mobile menu
 * ========================================================================== */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { appConfig } from "../../config/appConfig.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useDismiss } from "../../hooks/useDismiss.js";
import { initials } from "../../utils/format.js";
import { PERM } from "../../utils/permissions.js";
import { NOTIFICATIONS_REFRESH_EVENT } from "../../services/api.js";
import { notificationService } from "../../services/notificationService.js";
import { metaOf, resolveNotifPath, timeAgo } from "../../utils/notifications.js";
import AccentSwatches from "./AccentSwatches.jsx";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return (
    <span className="app-clock">
      {now.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}{"  "}
      {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
    </span>
  );
}

function Dropdown({ className = "", buttonClass, buttonTitle, buttonContent, children, keepOpenInside = false, onOpen }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, ref, () => setOpen(false));
  const toggle = () => setOpen((o) => { const next = !o; if (next) onOpen?.(); return next; });
  return (
    <li className={`nav-item dropdown ${className}`} ref={ref}>
      <button type="button" className={buttonClass} title={buttonTitle} aria-expanded={open} onClick={toggle}>{buttonContent}</button>
      {open && (
        <div className={`dropdown-menu dropdown-menu-end show ${keepOpenInside ? "app-look-menu" : ""}`}
          onClick={keepOpenInside ? undefined : () => setOpen(false)}>
          {children}
        </div>
      )}
    </li>
  );
}

function NotificationBell() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  useDismiss(open, ref, () => setOpen(false));

  const loadCount = useCallback(async () => {
    try {
      const r = await notificationService.unreadCount();
      setUnread(Number(r.data?.unread || 0));
    } catch { /* ignore transient failures */ }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const r = await notificationService.list({ items_per_page: 12, page: 1 });
      setItems(r.data || []);
      setUnread(Number(r.meta?.unread || 0));
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCount();
    const onRefresh = () => { loadCount(); if (open) loadList(); };
    const onFocus = () => loadCount();
    const timer = setInterval(loadCount, 30000);
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, onRefresh);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadCount, loadList, open]);

  const toggle = () => {
    setOpen((o) => {
      const next = !o;
      if (next) loadList();
      return next;
    });
  };

  const openItem = async (n) => {
    if (!n.is_read) {
      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
      notificationService.markRead(n.id).catch(() => {});
    }
    setOpen(false);
    navigate(resolveNotifPath(n.link, user, can) || "/notifications");
  };

  const markAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, is_read: true })));
    setUnread(0);
    try { await notificationService.markAllRead(); } catch { loadList(); }
  };

  return (
    <li className="nav-item dropdown" ref={ref}>
      <button type="button" className="app-topbar-btn app-bell-btn" title="Notifications" aria-expanded={open} onClick={toggle}>
        <i className="fas fa-bell" />
        {unread > 0 && <span className="app-bell-badge">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <div className="dropdown-menu dropdown-menu-end show app-notif-menu">
          <div className="app-notif-head">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold">Notifications</span>
              {unread > 0 && <span className="badge bg-primary rounded-pill">{unread}</span>}
            </div>
            {unread > 0 && (
              <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={markAll}>
                Mark all read
              </button>
            )}
          </div>
          <div className="app-notif-list">
            {loading && !items.length ? (
              <div className="p-3 text-center text-muted small"><i className="fas fa-circle-notch fa-spin me-1" />Loading...</div>
            ) : !items.length ? (
              <div className="p-4 text-center text-muted small">
                <i className="fas fa-bell-slash d-block mb-2 fs-5 opacity-50" />
                No notifications yet.
              </div>
            ) : items.map((n) => {
              const m = metaOf(n.module);
              return (
                <button key={n.id} type="button" className={`app-notif-item${n.is_read ? "" : " unread"}`} onClick={() => openItem(n)}>
                  <span className={`ui-icon-tile tone-${m.tone}`}><i className={m.icon} /></span>
                  <div className="min-w-0 flex-grow-1 text-start">
                    <div className="app-notif-title">{n.title}</div>
                    <div className="app-notif-msg">{n.message}</div>
                    <div className="app-notif-time">{m.label} &middot; {timeAgo(n.adon)}</div>
                  </div>
                  {!n.is_read && <span className="app-notif-dot" />}
                </button>
              );
            })}
          </div>
          <div className="app-notif-foot">
            <Link to="/notifications" className="small fw-semibold text-decoration-none" onClick={() => setOpen(false)}>
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </li>
  );
}

export default function TopBar({ title, onToggleOffcanvas }) {
  const { user, can, logout } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();
  const canNotifications = can([PERM.NOTIFICATION.view, PERM.NOTIFICATION.manage]);

  return (
    <nav className="navbar col-lg-12 col-12 p-0 fixed-top d-flex flex-row d-print-none" id="liri_skydash_divid_top_nav">
      <div className="text-center navbar-brand-wrapper d-flex align-items-center justify-content-start">
        <Link className="navbar-brand brand-logo" to="/"><img src={appConfig.APP_LOGO_WIDE} className="me-2" alt="logo" /></Link>
        <Link className="navbar-brand brand-logo-mini" to="/"><img src={appConfig.APP_LOGO_SMALL} alt="logo" /></Link>
      </div>
      <div className="navbar-menu-wrapper d-flex align-items-center justify-content-end">
        <button className="navbar-toggler align-self-center d-none d-lg-inline-block" type="button" data-toggle="minimize" title="Collapse menu" onClick={theme.toggleSidebar}>
          <i className="fas fa-bars-staggered" />
        </button>
        <div className="flex-grow-1 ms-2 me-2 overflow-hidden"><div className="h4 my-0" id="liri_skydash_divid_top_nav_title">{title}</div></div>
        <ul className="navbar-nav navbar-nav-right flex-row align-items-center">
          {appConfig.APP_LOGO_RIGHT && (
            <li className="nav-item app-hide-lg align-items-center me-2"><img src={appConfig.APP_LOGO_RIGHT} alt="" style={{ maxWidth: 160, height: 28 }} /></li>
          )}
          <li className="nav-item app-hide-md me-1"><Clock /></li>
          <li className="nav-item app-hide-md"><span className="app-topbar-sep" /></li>
          <li className="nav-item">
            <button type="button" className="app-topbar-btn" onClick={theme.toggleTheme} title="Switch light / dark theme">
              <i className={`liri-theme-icon fas ${theme.theme === "dark" ? "fa-sun" : "fa-moon"}`} />
            </button>
          </li>
          {canNotifications && <NotificationBell />}
          <Dropdown className="app-hide-sm" buttonClass="app-topbar-btn" buttonTitle="Colour & density" buttonContent={<i className="fas fa-palette" />} keepOpenInside>
            <h6 className="dropdown-header">Accent colour</h6>
            <AccentSwatches />
            <div className="dropdown-divider" />
            <h6 className="dropdown-header">Density</h6>
            <a className="dropdown-item pointer" onClick={() => theme.setDensity("compact")}><i className="fas fa-table-cells me-2" />Compact</a>
            <a className="dropdown-item pointer" onClick={() => theme.setDensity("comfortable")}><i className="fas fa-table-cells-large me-2" />Comfortable</a>
          </Dropdown>
          <Dropdown buttonClass="app-topbar-btn app-avatar" buttonTitle={user?.name} buttonContent={initials(user?.name)}>
            <div className="px-3 py-2 small"><div className="fw-bold">{user?.name}</div><div className="text-muted">{user?.email}</div><div className="mt-1"><span className="badge bg-primary">{user?.group || ""}</span></div></div>
            <div className="dropdown-divider" />
            {can([PERM.PROFILE.view_own, PERM.PROFILE.view_all]) && (
              <a className="dropdown-item pointer" onClick={() => navigate("/profile")}><i className="fas fa-user me-2" />My Profile</a>
            )}
            <a className="dropdown-item pointer text-danger" onClick={logout}><i className="fas fa-arrow-right-from-bracket me-2" />Logout</a>
          </Dropdown>
        </ul>
        <button className="navbar-toggler navbar-toggler-right d-lg-none align-self-center ms-1" type="button" data-toggle="offcanvas" title="Menu" onClick={onToggleOffcanvas}>
          <i className="fas fa-bars" />
        </button>
      </div>
    </nav>
  );
}
