import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import documentService from "../services/documentService";

const ManagerPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleVerify = async (id) => {
    try {
      const result = await documentService.verify(id);
      toast[result.isIntact ? "success" : "error"](
        result.isIntact ? "Document is authentic!" : "Document has been tampered!"
      );
      fetchDocuments();
    } catch {
      toast.error("Verification failed");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem 1rem" }}>
        <div style={sectionCard}>
          <h2 style={{ fontSize: "1.3rem", fontWeight: "700" }}>
            👔 Manager Panel
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "4px" }}>
            Review and verify all documents
          </p>
        </div>

        <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>
          📁 All Documents
        </h3>

        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading...</p>
        ) : documents.length === 0 ? (
          <div style={{ ...sectionCard, textAlign: "center", padding: "3rem" }}>
            <p style={{ color: "var(--text-muted)" }}>No documents found</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {documents.map((doc) => (
              <div key={doc._id} style={docCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <p style={{ fontWeight: "600" }}>{doc.originalName}</p>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      Owner: {doc.owner?.username} | Size: {(doc.size / 1024).toFixed(1)} KB
                    </p>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      Status: {doc.isVerified ? "✅ Verified" : "⏳ Not Verified"}
                    </p>
                  </div>
                  <button onClick={() => handleVerify(doc._id)} style={primaryBtn}>
                    Verify
                  </button>
                </div>
              </div>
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

const docCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  padding: "1.25rem",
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

export default ManagerPanel;
