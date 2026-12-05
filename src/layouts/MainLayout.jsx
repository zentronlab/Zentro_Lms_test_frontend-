/* =============================================================================
 * FILE    : src/layouts/MainLayout.jsx
 * PURPOSE : The app shell after login (home.html + liri_skydash_menu.js):
 *   top bar, left menu, page content (<Outlet/>), footer, bottom dock.
 *   - the menu is the one of the user's ROLE (routes/menuConfig.js); items the
 *     user may not see are removed (permission ids, 0 = everyone)
 *   - top-bar title + browser tab title follow the current page
 *   - tablets / phones: off-canvas menu (backdrop click closes) + bottom dock
 * ========================================================================== */
import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { appConfig } from "../config/appConfig.js";
import { menuFor, findByPath } from "../routes/menuConfig.js";
import TopBar from "../components/layout/TopBar.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import BottomDock from "../components/layout/BottomDock.jsx";
import Footer from "../components/layout/Footer.jsx";

/* the menu the user may see (liri_skydash_create_menu_items_with_permission) */
export const useVisibleMenu = () => {
  const { can, user } = useAuth();
  return useMemo(
    () => menuFor(user?.role).map((g) => ({ ...g, items: g.items.filter((it) => can(it.permid)) })).filter((g) => g.items.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user],
  );
};

export default function MainLayout() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const menu = useVisibleMenu();
  const [offcanvas, setOffcanvas] = useState(false);

  const entry = findByPath(location.pathname, menuFor(user?.role));
  const current = entry ? { mainId: entry.mainId, subId: entry.subId } : null;
  const title = entry?.item.topTitle || "";

  useEffect(() => {
    document.title = title ? `${title} | ${appConfig.APP_NAME}` : appConfig.APP_NAME;
    window.scrollTo(0, 0);
    setOffcanvas(false);
  }, [location.pathname, title]);

  useEffect(() => {
    document.body.classList.toggle("app-menu-open", offcanvas);
    if (!offcanvas) return undefined;
    const onDown = (e) => { if (!e.target.closest("#sidebar, .navbar-toggler-right")) setOffcanvas(false); };
    document.addEventListener("click", onDown);
    return () => document.removeEventListener("click", onDown);
  }, [offcanvas]);

  return (
    <div className="container-scroller">
      <TopBar title={title} onToggleOffcanvas={() => setOffcanvas((o) => !o)} />
      <div className="container-fluid page-body-wrapper">
        <Sidebar menu={menu} current={current} offcanvasOpen={offcanvas} onNavigate={() => setOffcanvas(false)} onLogout={logout} />
        <div className="main-panel">
          <div className="content-wrapper" id="liri_skydash_divid_content">
            <Outlet />
          </div>
          <Footer />
        </div>
      </div>
      <BottomDock menu={menu} current={current} onLogout={logout} />
    </div>
  );
}
