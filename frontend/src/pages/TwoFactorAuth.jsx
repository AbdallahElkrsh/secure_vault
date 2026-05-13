import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import authService from "../services/authService";

const TwoFactorAuth = () => {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;

  if (!userId) {
    navigate("/login");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authService.verify2FA({ token, userId });
      login(data.user, data.token);
      toast.success("2FA verified successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2.5rem" }}>🔑</div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginTop: "0.5rem" }}>
            Two-Factor Authentication
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Enter the 6-digit code from your authenticator app
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="000000"
            maxLength={6}
            required
            style={{
              ...inputStyle,
              textAlign: "center",
              fontSize: "1.5rem",
              letterSpacing: "0.5rem",
            }}
          />

          <button type="submit" disabled={loading} style={submitBtnStyle}>
            {loading ? "Verifying..." : "Verify Code"}
          </button>
        </form>

        <p
          onClick={() => navigate("/login")}
          style={{
            textAlign: "center",
            marginTop: "1rem",
            fontSize: "0.875rem",
            color: "var(--text-muted)",
            cursor: "pointer",
          }}
        >
          ← Back to Login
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
  maxWidth: "380px",
  boxShadow: "var(--shadow)",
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
};

export default TwoFactorAuth;
