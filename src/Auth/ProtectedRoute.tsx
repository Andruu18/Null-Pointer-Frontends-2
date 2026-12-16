import { Navigate, Outlet } from "react-router";
import { isLoggedIn } from "./token";

export default function ProtectedRoute() {
  return isLoggedIn() ? <Outlet /> : <Navigate to="/login" replace />;
}