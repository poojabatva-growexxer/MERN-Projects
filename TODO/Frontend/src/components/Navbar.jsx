import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";
import toast from "react-hot-toast";

export default function Navbar({ onNewTask }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out!");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">✓</span>
        <span className="navbar-name">TaskFlow</span>
      </div>

      <div className="navbar-right">
        <button className="btn-primary btn-sm" onClick={onNewTask}>
          + New Task
        </button>
        <button
          className="btn-theme-toggle"
          onClick={toggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? "☀️" : "🌙"}
        </button>
        <div className="navbar-user">
          <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || "U"}</div>
          <span className="user-name">{user?.username}</span>
        </div>
        <button className="btn-logout" onClick={handleLogout}>Sign Out</button>
      </div>
    </nav>
  );
}
