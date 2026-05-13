import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import DocumentCard from "../components/DocumentCard";
import { useAuth } from "../context/AuthContext";
import documentService from "../services/documentService";
import authService from "../services/authService";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [twoFACode, setTwoFACode] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const data = await documentService.getAll();
      setDocuments(data);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    setDocuments((prev) => prev.filter((d) => d._id !== id));
  };

  const handleVerify = async (id) => {
    try {
      const result = await documentService.verify(id);
      setVerifyResult(result);
      toast[result.isIntact ? "success" : "error"](
        result.isIntact ? "Document is authentic!" : "Document has been tampered!"
      );
    } catch {
      toast.error("Verification failed");
    }
  };

  const handleSetup2FA = async () => {
    try {
      const data = await authService.setup2FA();
      setQrData(data);
      setShowQR(true);
    } catch {
      toast.error("Failed to setup 2FA");
    }
  };

  const handleVerify2FA = async () => {
    try {
      await authService.verify2FA({ token: twoFACode, userId: user?._id });
      toast.success("2FA enabled successfully!");
      setShowQR(false);
      setTwoFACode("");
    } catch {
      toast.error("Invalid code");
    }
  };

  const handleDisable2FA = async () => {
    if (!window.confirm("Disable 2FA?")) return;
    try {
      await authService.disable2FA();
      toast.success("2FA disabled");
    } catch {
      toast.error("Failed to disable 2FA");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem 1rem" }}>

        {/* Welcome */}
        <div style={sectionCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: "700" }}>
                Welcome back, {user?.username} 👋
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "4px" }}>
                You have {documents.length} document{documents.length !== 1 ? "s" : ""} stored
              </p>
            </div>
            <button
              onClick={() => navigate("/upload")}
              style={primaryBtn}
            >
              + Upload Document
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Total Documents", value: documents.length, icon: "📄" },
            { label: "Verified", value: documents.filter(d => d.isVerified).length, icon: "✅" },
            { label: "Your Role", value: user?.role?.toUpperCase(), icon: "👤" },
            { label: "2FA Status", value: user?.twoFactorEnabled ? "Enabled" : "Disabled", icon: "🔑" },
          ].map((stat, i) => (
            <div key={i} style={statCard}>
              <div style={{ fontSize: "1.5rem" }}>{stat.icon}</div>
              <div style={{ fontSize: "1.4rem", fontWeight: "700", marginTop: "0.25rem" }}>{stat.value}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* 2FA Section */}
        <div style={{ ...sectionCard, marginBottom: "2rem" }}>
          <h3 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "1rem" }}>
            🔑 Two-Factor Authentication
          </h3>
          {!showQR ? (
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {!user?.twoFactorEnabled ? (
                <button onClick={handleSetup2FA} style={primaryBtn}>
                  Enable 2FA
                </button>
              ) : (
                <button onClick={handleDisable2FA} style={dangerBtn}>
                  Disable 2FA
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                Scan this QR code with your authenticator app (Google Authenticator / Authy)
              </p>
              {qrData?.qrCode && (
                <img src={qrData.qrCode} alt="QR Code" style={{ width: "180px", borderRadius: "8px" }} />
              )}
              <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={twoFACode}
                  onChange={(e) => setTwoFACode(e.target.value)}
                  maxLength={6}
                  style={{ ...inputStyle, maxWidth: "200px" }}
                />
                <button onClick={handleVerify2FA} style={primaryBtn}>
                  Confirm
                </button>
                <button onClick={() => setShowQR(false)} style={ghostBtn}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Verify Result */}
        {verifyResult && (
          <div style={{
            ...sectionCard,
            marginBottom: "2rem",
            borderColor: verifyResult.isIntact ? "var(--success)" : "var(--danger)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "600" }}>
                {verifyResult.isIntact ? "✅ Document Authentic" : "❌ Document Tampered"}
              </h3>
              <button onClick={() => setVerifyResult(null)} style={ghostBtn}>✕</button>
            </div>
            <div style={{ marginTop: "0.75rem", fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", flexDirection: "column", gap: "4px" }}>
              <span>Hash Match: {verifyResult.hashMatch ? "✅" : "❌"}</span>
              <span>Signature Valid: {verifyResult.signatureValid ? "✅" : "❌"}</span>
              <span>File: {verifyResult.originalName}</span>
            </div>
          </div>
        )}

        {/* Documents */}
        <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>
          📁 Your Documents
        </h3>

        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading documents...</p>
        ) : documents.length === 0 ? (
          <div style={{ ...sectionCard, textAlign: "center", padding: "3rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
            <p style={{ color: "var(--text-muted)" }}>No documents yet</p>
            <button onClick={() => navigate("/upload")} style={{ ...primaryBtn, marginTop: "1rem" }}>
              Upload your first document
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
            {documents.map((doc) => (
              <DocumentCard
                key={doc._id}
                doc={doc}
                onDelete={handleDelete}
                onVerify={handleVerify}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const sectionCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "1.5rem",
  marginBottom: "1.5rem",
};

const statCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "1.25rem",
  textAlign: "center",
};

const primaryBtn = {
  background: "var(--primary)",
  color: "white",
  border: "none",
  padding: "8px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.9rem",
  fontWeight: "600",
};

const dangerBtn = {
  background: "var(--danger)",
  color: "white",
  border: "none",
  padding: "8px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.9rem",
  fontWeight: "600",
};

const ghostBtn = {
  background: "transparent",
  color: "var(--text-muted)",
  border: "1px solid var(--border)",
  padding: "8px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.9rem",
};

const inputStyle = {
  padding: "0.65rem 1rem",
  background: "var(--bg-input)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  color: "var(--text)",
  fontSize: "0.95rem",
  outline: "none",
  width: "100%",
};

export default Dashboard;
