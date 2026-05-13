import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const roleColor = {
    admin: "var(--danger)",
    manager: "var(--warning)",
    user: "var(--success)",
  };

  return (
    <nav style={{
      background: "var(--bg-card)",
      borderBottom: "1px solid var(--border)",
      padding: "0 2rem",
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <Link to="/dashboard" style={{
        fontSize: "1.2rem",
        fontWeight: "700",
        color: "var(--primary-light)",
        textDecoration: "none",
        display: "flex",
        alignItems: "center",
        gap: "8px",
      }}>
        🔐 SecureVault
      </Link>

      {/* Nav Links */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <Link to="/dashboard" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
          Dashboard
        </Link>
        <Link to="/upload" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
          Upload
        </Link>
        <Link to="/verify" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
          Verify
        </Link>
        {user?.role === "manager" && (
          <Link to="/manager" style={{ color: "var(--warning)", textDecoration: "none" }}>
            Manager Panel
          </Link>
        )}
        {user?.role === "admin" && (
          <Link to="/admin" style={{ color: "var(--danger)", textDecoration: "none" }}>
            Admin Panel
          </Link>
        )}
      </div>

      {/* User Info */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          {user?.username}
        </span>
        <span style={{
          fontSize: "0.75rem",
          padding: "2px 10px",
          borderRadius: "999px",
          background: roleColor[user?.role] + "22",
          color: roleColor[user?.role],
          fontWeight: "600",
          textTransform: "uppercase",
        }}>
          {user?.role}
        </span>
        <button
          onClick={handleLogout}
          style={{
            background: "transparent",
            border: "1px solid var(--border)",
            color: "var(--text-muted)",
            padding: "6px 14px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "0.85rem",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
