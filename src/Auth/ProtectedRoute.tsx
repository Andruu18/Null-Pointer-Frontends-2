import { Navigate, Outlet, useLocation } from "react-router";
import { isLoggedIn } from "./token";
import { rememberAfterLogin } from "./AfteLogin";

export default function ProtectedRoute() {
  const location = useLocation();

  if (isLoggedIn()) return <Outlet />;

  // Si llegó con un enlace (por ejemplo /invitacion/ABCD2345), vuelve ahí después del login
  if (location.pathname !== "/") rememberAfterLogin(location.pathname);
  return <Navigate to="/login" replace />;
}