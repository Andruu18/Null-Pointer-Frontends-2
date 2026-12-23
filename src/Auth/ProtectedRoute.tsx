import { Navigate, Outlet, useLocation } from "react-router";
import { isLoggedIn } from "./token";
import { rememberAfterLogin } from "./AfteLogin";

export default function ProtectedRoute() {
  const location = useLocation();

  if (isLoggedIn()) return <Outlet />;


  if (location.pathname !== "/") rememberAfterLogin(location.pathname);
  return <Navigate to="/login" replace />;
}