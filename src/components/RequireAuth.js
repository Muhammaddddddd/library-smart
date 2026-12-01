import { Navigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../utils/auth";


export default function RequireAuth({ role, children }) {
  if (!isLoggedIn()) return <Navigate to="/login" />;
  if (role && getUser().role !== role) return <Navigate to="/books" />;
  return children;
}
