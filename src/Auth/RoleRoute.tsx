import { Navigate, Outlet } from "react-router";
import { getTokenPayload, type Role } from "./token";

type Props = { roles: Role[] };

export default function RoleRoute({ roles }: Props) {
  const user = getTokenPayload();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}