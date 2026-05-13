import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import authService from "../services/authService";

const Register = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const data = await authService.register({
        username: form.username,
        email: form.email,
        password: form.password,
      });

      login(data.user, data.token);
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const p = form.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[!@#$%^&*]/.test(p)) score++;
    if (score <= 1) return { label: "Weak", color: "var(--danger)" };
    if (score <= 3) return { label: "Medium", color: "var(--warning)" };
    return { label: "Strong", color: "var(--success)" };
  };

  const strength = getPasswordStrength();

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2.5rem" }}>🔐</div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginTop: "0.5rem" }}>
            Create Account
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Join SecureVault today
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={labelStyle}>Username</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="johndoe"
              required
              style={inputStyle}
            />
          </div>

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
            {strength && (
              <p style={{ fontSize: "0.78rem", color: strength.color, marginTop: "4px" }}>
                Password strength: {strength.label}
              </p>
            )}
            <ul style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "6px", paddingLeft: "1rem" }}>
              <li style={{ color: form.password.length >= 8 ? "var(--success)" : "inherit" }}>At least 8 characters</li>
              <li style={{ color: /[A-Z]/.test(form.password) ? "var(--success)" : "inherit" }}>One uppercase letter</li>
              <li style={{ color: /[0-9]/.test(form.password) ? "var(--success)" : "inherit" }}>One number</li>
              <li style={{ color: /[!@#$%^&*]/.test(form.password) ? "var(--success)" : "inherit" }}>One special character</li>
            </ul>
          </div>

          <div>
            <label style={labelStyle}>Confirm Password</label>
            <input
              type="password"
              name="confirm"
              value={form.confirm}
              onChange={handleChange}
              placeholder="••••••••"
              required
              style={{
                ...inputStyle,
                borderColor: form.confirm && form.password !== form.confirm
                  ? "var(--danger)" : "var(--border)",
              }}
            />
          </div>

          <button type="submit" disabled={loading} style={submitBtnStyle}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary-light)" }}>
            Sign in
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

export default Register;
