import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const token = sessionStorage.getItem("auth_token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  let user;

  try {
    user = jwtDecode(token);
  } catch {
    sessionStorage.removeItem("auth_token");
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
