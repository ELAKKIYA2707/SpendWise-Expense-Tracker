
import { Bell, Menu, Search, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Topbar({ title, onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchText.trim().toLowerCase();
    if (!query) return;

    if (query.includes("expense")) {
      navigate("/expenses");
    } else if (query.includes("income")) {
      navigate("/income");
    } else if (query.includes("budget")) {
      navigate("/budgets");
    } else if (query.includes("report")) {
      navigate("/reports");
    } else if (query.includes("profile")) {
      navigate("/profile");
    } else if (query.includes("dashboard")) {
      navigate("/");
    }

    setShowSearch(false);
    setSearchText("");
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-button mobile-menu"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        <div>
          <div className="topbar-title">{title}</div>
          <div className="topbar-subtitle">
            Your personal finance workspace
          </div>
        </div>
      </div>

      <div className="topbar-actions">

        {showSearch && (
          <form className="topbar-search-form" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search pages..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              autoFocus
            />
          </form>
        )}

        <button
          className="icon-button"
          aria-label="Search"
          onClick={() => {
            setShowSearch(!showSearch);
            setShowNotifications(false);
          }}
        >
          <Search size={17} />
        </button>

        <div className="notification-wrapper">
          <button
            className="icon-button"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowSearch(false);
            }}
          >
            <Bell size={17} />
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <h3>Notifications</h3>
              <p>You are all caught up!</p>
              <span>No new notifications available.</span>
            </div>
          )}
        </div>

        <div className="topbar-user-avatar">
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt="Profile"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span>
              {user?.fullName?.charAt(0)?.toUpperCase() || "S"}
            </span>
          )}
        </div>

        <button
          className="topbar-signout"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

      </div>
    </header>
  );
}
