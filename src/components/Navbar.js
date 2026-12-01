import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { getUser, isLoggedIn, logout } from "../utils/auth";
import { ROLES } from "../constants";
import { useCart } from "../context/CartContext";

function Icon({ children }) {
  return (
    <svg
      className="nav-icon"
      width="20"
      height="20"
      style={{ marginRight: "6px" }}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const HomeIcon = () => (
  <Icon>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h5v-6h4v6h5V10" />
  </Icon>
);
const RequestsIcon = () => (
  <Icon>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 4h6v3H9z" />
    <path d="M9 12h6M9 16h6" />
  </Icon>
);
const BookIcon = () => (
  <Icon>
    <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
    <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
  </Icon>
);

const CartIcon = () => (
  <Icon>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.5L22 8H6" />
  </Icon>
);

const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);

const LogoutIcon = () => (
  <Icon>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </Icon>
);

// NavLink gives us isActive, so the page you are on stays highlighted
const linkClass = ({ isActive }) => "nav-link" + (isActive ? " active" : "");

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
      <NavLink to="/home" className={linkClass}>
        <HomeIcon />
        <span className="nav-label">Home</span>
      </NavLink>

      <NavLink to="/books" className={linkClass}>
        <BookIcon />
        <span className="nav-label">Books</span>
      </NavLink>
      {isLibrarian && (
        <NavLink to="/reservations" className={linkClass}>
          <RequestsIcon />
          <span className="nav-label">Reservations</span>
        </NavLink>
      )}

      {!isLibrarian && (
        <>
          <NavLink to="/cart" className={linkClass}>
            <CartIcon />
            <span className="nav-label">Cart</span>
            {items.length > 0 && <span className="cart-count">{items.length}</span>}
          </NavLink>
          <NavLink to="/my-reservations" className={linkClass}>
            <RequestsIcon />
            <span className="nav-label">My reservations</span>
          </NavLink>
        </>
      )}

      <div className="nav-right" style={{ marginLeft: "auto", display: "flex", gap: "24px" }}>
        <NavLink
          to={isLibrarian ? "/librarian-profile" : "/student-profile"}
          className={linkClass}
        >
          <UserIcon />
          <span className="nav-label">Profile</span>
        </NavLink>

        <a href="/login" className="nav-link nav-logout" onClick={handleLogout}>
          <LogoutIcon />
          <span className="nav-label">Log out</span>
        </a>
      </div>
    </nav>
  );
}