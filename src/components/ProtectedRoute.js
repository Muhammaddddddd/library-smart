import { Navigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../utils/auth";

// <ProtectedRoute>            -> any logged-in user
// <ProtectedRoute role="...">  -> only that role, others go to /home
export default function ProtectedRoute({ role, children }) {
  const user = getUser();
  if (!isLoggedIn() || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/home" replace />;
  return children;
}