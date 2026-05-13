import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import authService from "../services/authService";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authService.login(form);
      if (data.requiresTwoFactor) {
        navigate("/2fa", { state: { userId: data.userId } });
        return;
      }
      login(data.user, data.token);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2.5rem" }}>🔐</div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginTop: "0.5rem" }}>
            SecureVault
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Sign in to your account
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <a href="https://localhost:5000/api/auth/github" style={oauthBtnStyle("#24292e")}>
            <span>🐙</span> Continue with GitHub
          </a>
          <a href="https://localhost:5000/api/auth/google" style={oauthBtnStyle("#4285f4")}>
            <span>🌐</span> Continue with Google
          </a>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
          <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>or</span>
          <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={loading} style={submitBtnStyle}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--primary-light)" }}>
            Register
          </Link>
        </p>

      </div>
    </div>
  );
};

const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--bg)",
  padding: "1rem",
};

const cardStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "2rem",
  width: "100%",
  maxWidth: "420px",
  boxShadow: "var(--shadow)",
};

const labelStyle = {
  display: "block",
  fontSize: "0.875rem",
  color: "var(--text-muted)",
  marginBottom: "0.4rem",
};

const inputStyle = {
  width: "100%",
  padding: "0.65rem 1rem",
  background: "var(--bg-input)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  color: "var(--text)",
  fontSize: "0.95rem",
  outline: "none",
};

const submitBtnStyle = {
  width: "100%",
  padding: "0.75rem",
  background: "var(--primary)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontSize: "1rem",
  fontWeight: "600",
  cursor: "pointer",
  marginTop: "0.5rem",
};

const oauthBtnStyle = (bg) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
  padding: "0.65rem",
  background: bg,
  color: "white",
  borderRadius: "8px",
  fontSize: "0.9rem",
  fontWeight: "500",
  textDecoration: "none",
  cursor: "pointer",
});

export default Login;
