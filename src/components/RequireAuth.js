import { Navigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../utils/auth";

// بيحمي الصفحة: لازم تكون مسجّل دخول، ولو حددنا role لازم يطابق
// مثال: <RequireAuth role="librarian"><AddBook /></RequireAuth>
export default function RequireAuth({ role, children }) {
  if (!isLoggedIn()) return <Navigate to="/login" />;
  if (role && getUser().role !== role) return <Navigate to="/books" />;
  return children;
}
