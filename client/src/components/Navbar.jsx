import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        🏠 Home<span>Connect</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        {user ? (
          <>
            <NavLink to="/my-listings">My Listings</NavLink>
            <NavLink to="/favorites">Favorites</NavLink>
            <NavLink to="/inquiries">Inquiries</NavLink>
            <Link to="/listings/new" className="btn btn-primary btn-small">
              + List a Home
            </Link>
            <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn btn-outline btn-small" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link to="/register" className="btn btn-primary btn-small">
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
