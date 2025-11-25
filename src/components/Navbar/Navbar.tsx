import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "../../context/UserContext";
import { getInitials, getAvatarColor } from "../../utils/helpers";
import "./Navbar.css";

const Navbar: React.FC = () => {
  const location = useLocation();
  const { user } = useUser();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎮</span>
          <span className="logo-text">Game Hub</span>
        </Link>

        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${isActive("/") ? "active" : ""}`}
          >
            Home
          </Link>
          <Link
            to="/pictionary"
            className={`nav-link ${isActive("/pictionary") ? "active" : ""}`}
          >
            Pictionary
          </Link>
          <Link
            to="/battleship"
            className={`nav-link ${isActive("/battleship") ? "active" : ""}`}
          >
            Battleship
          </Link>
          <Link
            to="/cards"
            className={`nav-link ${isActive("/cards") ? "active" : ""}`}
          >
            Cards
          </Link>
        </div>

        <div className="navbar-user">
          {user ? (
            <div className="user-info">
              <div
                className="user-avatar"
                style={{ backgroundColor: getAvatarColor(user.id) }}
              >
                {getInitials(user.name)}
              </div>
              <span className="user-name">{user.name}</span>
            </div>
          ) : (
            <span className="user-guest">Guest</span>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

