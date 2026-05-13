import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import authService from "../services/authService";
import { toast } from "react-toastify";

const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get("token");

      if (!token) {
        toast.error("OAuth login failed");
        navigate("/login");
        return;
      }

      try {
        localStorage.setItem("token", token);
        const userData = await authService.getMe();
        login(userData, token);
        toast.success("Logged in successfully!");
        navigate("/dashboard");
      } catch {
        toast.error("OAuth login failed");
        navigate("/login");
      }
    };

    handleCallback();
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--bg)",
      flexDirection: "column",
      gap: "1rem",
    }}>
      <div style={{ fontSize: "2rem" }}>🔐</div>
      <p style={{ color: "var(--text-muted)" }}>Completing login...</p>
    </div>
  );
};

export default OAuthCallback;
