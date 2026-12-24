/* =============================================================================
 * FILE    : src/components/layout/TopBar.jsx
 * PURPOSE : Clean education-product top header with sidebar collapse toggle,
 *           breadcrumbs, page title, quick navigation search, notifications,
 *           theme switcher, display density menu, and user profile menu.
 * ========================================================================== */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Rows3,
  Rows4,
  Search,
  Sun,
  User,
} from "lucide-react";
import { appConfig } from "../../config/appConfig.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useDismiss } from "../../hooks/useDismiss.js";
import { initials } from "../../utils/format.js";
import { PERM, ROLE_LABEL } from "../../utils/permissions.js";
import { NOTIFICATIONS_REFRESH_EVENT } from "../../services/api.js";
import { notificationService } from "../../services/notificationService.js";
import { metaOf, resolveNotifPath, timeAgo } from "../../utils/notifications.js";
import { flatMenu } from "../../routes/menuConfig.js";
import AccentSwatches from "./AccentSwatches.jsx";
import Modal from "../modals/Modal.jsx";
import NavIcon from "../common/NavIcon.jsx";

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

function QuickJump({ menu }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const items = useMemo(() => {
    const flat = flatMenu(menu);
    const term = q.trim().toLowerCase();
    if (!term) return flat;
    return flat.filter((x) =>
      `${x.group.title} ${x.item.title} ${x.item.topTitle} ${x.group.section || ""}`.toLowerCase().includes(term),
    );
  }, [menu, q]);

  const go = (path) => { setOpen(false); navigate(path); };

  return (
    <>
      <button type="button" className="ds-topbar-search me-2" onClick={() => setOpen(true)} aria-label="Quick navigation search">
        <Search size={14} strokeWidth={2} />
        <span>Jump to page...</span>
        <kbd>Ctrl K</kbd>
      </button>
      <Modal show={open} popup onClose={() => setOpen(false)} title="Quick navigation" dialogClass="modal-md modal-fullscreen-sm-down">
        <div className="mb-3">
          <input ref={inputRef} type="search" className="form-control" placeholder="Search courses, students, exams, settings..."
            value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="d-flex flex-column gap-1" style={{ maxHeight: 340, overflowY: "auto" }}>
          {items.length ? items.map((x) => (
            <button key={`${x.mainId}-${x.subId}`} type="button"
              className="dropdown-item justify-content-between py-2"
              onClick={() => go(x.item.path)}>
              <span className="d-flex align-items-center gap-2">
                <span className="ds-list-icon" style={{ width: 28, height: 28, flexBasis: 28 }}>
                  <NavIcon name={x.group.lucide} size={14} />
                </span>
                <span>
                  <span className="d-block fw-semibold">{x.item.title}</span>
                  <span className="d-block text-muted" style={{ fontSize: "0.72rem" }}>{x.group.section || x.group.title}</span>
                </span>
              </span>
              <ChevronRight size={14} className="text-muted" />
            </button>
          )) : <div className="text-center text-muted py-4 small">No matching pages found.</div>}
        </div>
      </Modal>
    </>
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
        <Bell size={17} strokeWidth={1.85} />
        {unread > 0 && <span className="app-bell-badge">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <div className="dropdown-menu dropdown-menu-end show app-notif-menu">
          <div className="app-notif-head">
            <div className="d-flex align-items-center gap-2">
              <span className="fw-semibold">Notifications</span>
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
                <Bell size={20} className="mb-2 opacity-50" />
                <div>No notifications yet.</div>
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

export default function TopBar({ title, breadcrumbs = [], menu = [], onToggleOffcanvas }) {
  const { user, can, logout } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();
  const canNotifications = can([PERM.NOTIFICATION.view, PERM.NOTIFICATION.manage]);

  return (
    <nav className="navbar col-lg-12 col-12 p-0 fixed-top d-flex flex-row d-print-none" id="zentro_skydash_divid_top_nav">
      <div className="text-center navbar-brand-wrapper d-flex align-items-center justify-content-start">
        <Link className="navbar-brand brand-logo" to="/"><img src={appConfig.APP_LOGO_WIDE} className="me-2" alt={appConfig.APP_NAME} /></Link>
        <Link className="navbar-brand brand-logo-mini" to="/"><img src={appConfig.APP_LOGO_SMALL} alt={appConfig.APP_NAME} /></Link>
      </div>
      <div className="navbar-menu-wrapper d-flex align-items-center justify-content-end">
        <button className="navbar-toggler align-self-center d-none d-lg-inline-flex" type="button" data-toggle="minimize"
          title={theme.sidebar === "icons" ? "Expand sidebar" : "Collapse sidebar"} onClick={theme.toggleSidebar}>
          {theme.sidebar === "icons" ? <PanelLeftOpen size={18} strokeWidth={1.85} /> : <PanelLeftClose size={18} strokeWidth={1.85} />}
        </button>

        <div className="ds-topbar-title-wrap flex-grow-1 me-3">
          {breadcrumbs.length > 0 && (
            <div className="ds-breadcrumbs" aria-label="Breadcrumb">
              {breadcrumbs.map((c, idx) => (
                <span key={c} className="d-inline-flex align-items-center gap-1">
                  {idx > 0 && <ChevronRight size={11} aria-hidden="true" />}
                  <span className={idx === breadcrumbs.length - 1 ? "ds-crumb-current" : ""}>{c}</span>
                </span>
              ))}
            </div>
          )}
          <div className="ds-topbar-title" id="zentro_skydash_divid_top_nav_title">{title || appConfig.APP_NAME}</div>
        </div>

        <ul className="navbar-nav navbar-nav-right flex-row align-items-center gap-1">
          {menu.length > 0 && <li className="nav-item"><QuickJump menu={menu} /></li>}
          <li className="nav-item">
            <button type="button" className="app-topbar-btn" onClick={theme.toggleTheme} title="Switch light / dark theme">
              {theme.theme === "dark" ? <Sun size={17} strokeWidth={1.85} /> : <Moon size={17} strokeWidth={1.85} />}
            </button>
          </li>
          {canNotifications && <NotificationBell />}
          <Dropdown className="app-hide-sm" buttonClass="app-topbar-btn" buttonTitle="Appearance" buttonContent={<Palette size={17} strokeWidth={1.85} />} keepOpenInside>
            <div className="ds-appearance-pop">
              <div className="ds-appearance-head-row">
                <div>
                  <div className="ds-appearance-head">Appearance</div>
                  <div className="ds-appearance-sub">Customize your workspace look</div>
                </div>
                <button
                  type="button"
                  className="ds-appearance-reset"
                  title="Reset to default"
                  onClick={() => {
                    theme.setTheme("light");
                    theme.setAccent("blue");
                    theme.setDensity("compact");
                  }}
                >
                  <RotateCcw size={13} strokeWidth={2} />
                </button>
              </div>

              <div className="ds-appearance-label">Theme mode</div>
              <div className="ds-seg-row mb-3" role="group" aria-label="Color mode">
                <button
                  type="button"
                  className={`ds-seg-btn${theme.theme === "light" ? " active" : ""}`}
                  onClick={() => theme.setTheme("light")}
                >
                  <Sun size={13} strokeWidth={2} />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  className={`ds-seg-btn${theme.theme === "dark" ? " active" : ""}`}
                  onClick={() => theme.setTheme("dark")}
                >
                  <Moon size={13} strokeWidth={2} />
                  <span>Dark</span>
                </button>
              </div>

              <AccentSwatches />

              <div className="ds-appearance-divider" />
              <div className="ds-appearance-label">Table density</div>
              <div className="ds-seg-row" role="group" aria-label="Display density">
                <button
                  type="button"
                  className={`ds-seg-btn${theme.density === "compact" ? " active" : ""}`}
                  onClick={() => theme.setDensity("compact")}
                >
                  <Rows4 size={13} strokeWidth={2} />
                  <span>Compact</span>
                </button>
                <button
                  type="button"
                  className={`ds-seg-btn${theme.density === "comfortable" ? " active" : ""}`}
                  onClick={() => theme.setDensity("comfortable")}
                >
                  <Rows3 size={13} strokeWidth={2} />
                  <span>Comfortable</span>
                </button>
              </div>
            </div>
          </Dropdown>
          <li className="nav-item d-none d-sm-flex"><span className="app-topbar-sep" /></li>
          <Dropdown buttonClass="app-topbar-btn app-avatar ms-1" buttonTitle={user?.name} buttonContent={initials(user?.name)}>
            <div className="px-3 py-2 small">
              <div className="fw-semibold">{user?.name}</div>
              <div className="text-muted text-truncate" style={{ maxWidth: 210 }}>{user?.email}</div>
              <div className="mt-1">
                <span className="badge-status info">{user?.group || ROLE_LABEL[user?.role] || user?.role}</span>
              </div>
            </div>
            <div className="dropdown-divider" />
            {can([PERM.PROFILE.view_own, PERM.PROFILE.view_all]) && (
              <a className="dropdown-item pointer" onClick={() => navigate("/profile")}>
                <User size={15} strokeWidth={1.85} />My Profile
              </a>
            )}
            <a className="dropdown-item pointer text-danger" onClick={logout}>
              <LogOut size={15} strokeWidth={1.85} />Sign out
            </a>
          </Dropdown>
        </ul>

        <button className="navbar-toggler navbar-toggler-right d-lg-none align-self-center ms-2" type="button" data-toggle="offcanvas" title="Menu" onClick={onToggleOffcanvas}>
          <Menu size={19} strokeWidth={1.85} />
        </button>
      </div>
    </nav>
  );
}
