import { Navigate, Outlet } from "react-router-dom";
import { isLoggedIn } from "../services/auth_service";
import { bisaAksesRute } from "../utils/route_guard";

export default function ProtectedRoute({ allowedRoles }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  if (!bisaAksesRute(allowedRoles)) {
    return <Navigate to="/beranda" replace />;
  }
  return <Outlet />;
}