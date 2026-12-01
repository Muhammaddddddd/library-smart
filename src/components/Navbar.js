import { Link, useLocation, useNavigate } from "react-router-dom";
import { getUser, isLoggedIn, logout } from "../utils/auth";
import { ROLES } from "../constants";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { items } = useCart();
  const user = getUser();

  // no navbar on the auth pages or when nobody is logged in
  if (pathname === "/login" || pathname === "/register") return null;
  if (!isLoggedIn() || !user) return null;

  const isLibrarian = user.role === ROLES.LIBRARIAN;

  function handleLogout(e) {
    e.preventDefault();
    logout();
    navigate("/login");
  }

  return (
    <nav>
      <Link to="/home">Home</Link>
      <Link to="/books">Books</Link>
      {!isLibrarian && (
        <Link to="/cart">
          Cart{items.length > 0 && <span className="cart-count">{items.length}</span>}
        </Link>
      )}
      <span className="nav-right">
        <Link to={isLibrarian ? "/librarian-profile" : "/student-profile"}>Profile</Link>
        <a href="/login" onClick={handleLogout}>Log out</a>
      </span>
    </nav>
  );
}