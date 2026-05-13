import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import api from "../services/api";

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/stats"),
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u))
      );
      toast.success("Role updated successfully");
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/toggle`);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isActive: res.data.isActive } : u
        )
      );
      toast.success(res.data.message);
    } catch {
      toast.error("Failed to toggle status");
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Delete this user permanently?")) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success("User deleted");
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const roleColor = {
    admin: "var(--danger)",
    manager: "var(--warning)",
    user: "var(--success)",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem 1rem" }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "0.5rem" }}>
          ⚙️ Admin Panel
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "2rem" }}>
          Manage users, roles, and system statistics
        </p>

        {/* Stats */}
        {stats && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "1rem",
            marginBottom: "2rem",
          }}>
            {[
              { label: "Total Users", value: stats.totalUsers, icon: "👥" },
              { label: "Total Documents", value: stats.totalDocuments, icon: "📄" },
              { label: "Admins", value: stats.roles.admin, icon: "🔴" },
              { label: "Managers", value: stats.roles.manager, icon: "🟡" },
              { label: "Users", value: stats.roles.user, icon: "🟢" },
            ].map((s, i) => (
              <div key={i} style={statCard}>
                <div style={{ fontSize: "1.5rem" }}>{s.icon}</div>
                <div style={{ fontSize: "1.4rem", fontWeight: "700" }}>{s.value}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Users Table */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          overflow: "hidden",
        }}>
          <div style={{ padding: "1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: "600" }}>👥 All Users</h3>
          </div>

          {loading ? (
            <p style={{ padding: "2rem", color: "var(--text-muted)" }}>Loading...</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg-input)" }}>
                    {["Username", "Email", "Role", "Status", "2FA", "Actions"].map((h) => (
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={tdStyle}>{u.username}</td>
                      <td style={{ ...tdStyle, color: "var(--text-muted)", fontSize: "0.85rem" }}>
                        {u.email}
                      </td>
                      <td style={tdStyle}>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          style={{
                            background: "var(--bg-input)",
                            border: "1px solid var(--border)",
                            color: roleColor[u.role],
                            padding: "4px 8px",
                            borderRadius: "6px",
                            fontSize: "0.82rem",
                            fontWeight: "600",
                            cursor: "pointer",
                          }}
                        >
                          <option value="user">user</option>
                          <option value="manager">manager</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          fontSize: "0.78rem",
                          padding: "3px 10px",
                          borderRadius: "999px",
                          background: u.isActive ? "#22c55e22" : "#ef444422",
                          color: u.isActive ? "var(--success)" : "var(--danger)",
                        }}>
                          {u.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ color: u.twoFactorEnabled ? "var(--success)" : "var(--text-muted)", fontSize: "0.85rem" }}>
                          {u.twoFactorEnabled ? "✅ On" : "❌ Off"}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            onClick={() => handleToggleStatus(u._id)}
                            style={smallBtn(u.isActive ? "var(--warning)" : "var(--success)")}
                          >
                            {u.isActive ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => handleDelete(u._id)}
                            style={smallBtn("var(--danger)")}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const statCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "1.25rem",
  textAlign: "center",
};

const thStyle = {
  padding: "0.75rem 1rem",
  textAlign: "left",
  fontSize: "0.82rem",
  color: "var(--text-muted)",
  fontWeight: "600",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const tdStyle = {
  padding: "0.9rem 1rem",
  fontSize: "0.9rem",
};

const smallBtn = (color) => ({
  background: color + "22",
  color: color,
  border: `1px solid ${color}44`,
  padding: "4px 10px",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "0.78rem",
  fontWeight: "600",
});

export default AdminPanel;
