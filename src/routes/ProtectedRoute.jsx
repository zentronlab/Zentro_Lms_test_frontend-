/* =============================================================================
 * FILE    : src/routes/ProtectedRoute.jsx
 *   <RequireAuth>      no session -> /login (and back here after login)
 *   <RequirePage>      a page of ANOTHER role's folder, or a page whose permission
 *                      ids the user lacks -> "You are not permitted to view this page."
 *   <HomeRedirect>     "/" -> the first page of the user's role menu (the dashboard)
 * ========================================================================== */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { findByPath, menuFor, roleOfPath } from "./menuConfig.js";
import { useVisibleMenu } from "../layouts/MainLayout.jsx";
import { ErrorCard } from "../components/forms/SearchPanel.jsx";
import Loader from "../components/common/Loader.jsx";

export function RequireAuth({ children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <Loader className="text-center text-muted" text="Loading..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

export function RequirePage({ children }) {
  const { can, user } = useAuth();
  const location = useLocation();
  const pathRole = roleOfPath(location.pathname);
  if (pathRole && pathRole !== user?.role) return <ErrorCard message="You are not permitted to view this page." />;
  const entry = findByPath(location.pathname, menuFor(user?.role));
  if (entry && !can(entry.item.permid)) return <ErrorCard message="You are not permitted to view this page." />;
  return children;
}

export function HomeRedirect() {
  const menu = useVisibleMenu();
  const target = menu[0]?.items[0]?.path;
  if (!target) return <ErrorCard message="You are not permitted to view any page. Please contact the administrator." />;
  return <Navigate to={target} replace />;
}
