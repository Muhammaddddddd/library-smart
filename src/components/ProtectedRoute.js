import { Navigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../utils/auth";


export default function ProtectedRoute({ role, children }) {
  const user = getUser();
  if (!isLoggedIn() || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/home" replace />;
  return children;
}