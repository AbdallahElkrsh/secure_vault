import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import documentService from "../services/documentService";

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_SIZE = 10 * 1024 * 1024;

const UploadDocument = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const validateFile = (f) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      toast.error("File type not allowed. Allowed: PDF, JPG, PNG, TXT, DOC, DOCX");
      return false;
    }
    if (f.size > MAX_SIZE) {
      toast.error("File size exceeds 10MB limit");
      return false;
    }
    return true;
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && validateFile(f)) setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && validateFile(f)) setFile(f);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("document", file);
      const data = await documentService.upload(formData);
      setResult(data.document);
      toast.success("Document uploaded and encrypted successfully!");
      setFile(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />
      <div style={{ maxWidth: "700px", margin: "0 auto", padding: "2rem 1rem" }}>

        <h2 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "0.5rem" }}>
          Upload Document
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "2rem" }}>
          Your document will be encrypted with AES-256 and signed with SHA-256
        </p>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById("fileInput").click()}
          style={{
            border: `2px dashed ${dragging ? "var(--primary)" : "var(--border)"}`,
            borderRadius: "var(--radius)",
            padding: "3rem",
            textAlign: "center",
            cursor: "pointer",
            background: dragging ? "var(--primary)11" : "var(--bg-card)",
            transition: "all 0.2s",
            marginBottom: "1.5rem",
          }}
        >
          <input
            id="fileInput"
            type="file"
            onChange={handleFileChange}
            style={{ display: "none" }}
            accept=".pdf,.jpg,.jpeg,.png,.txt,.doc,.docx"
          />
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
            {file ? "📄" : "☁️"}
          </div>
          {file ? (
            <div>
              <p style={{ fontWeight: "600" }}>{file.name}</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "4px" }}>
                {formatSize(file.size)} • {file.type}
              </p>
            </div>
          ) : (
            <div>
              <p style={{ fontWeight: "600" }}>Drop file here or click to browse</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "4px" }}>
                PDF, JPG, PNG, TXT, DOC, DOCX — max 10MB
              </p>
            </div>
          )}
        </div>

        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "1rem 1.25rem",
          marginBottom: "1.5rem",
          fontSize: "0.85rem",
          color: "var(--text-muted)",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}>
          <p>🔒 <strong style={{ color: "var(--text)" }}>AES-256-CBC</strong> encryption before storage</p>
          <p>🔏 <strong style={{ color: "var(--text)" }}>SHA-256</strong> hash generated for integrity</p>
          <p>✍️ <strong style={{ color: "var(--text)" }}>RSA Digital Signature</strong> applied to hash</p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            onClick={handleUpload}
            disabled={loading || !file}
            style={{
              ...primaryBtn,
              opacity: loading || !file ? 0.6 : 1,
              cursor: loading || !file ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Encrypting & Uploading..." : "🔐 Upload Securely"}
          </button>
          <button onClick={() => navigate("/dashboard")} style={ghostBtn}>
            Cancel
          </button>
        </div>

        {result && (
          <div style={{
            marginTop: "2rem",
            background: "var(--bg-card)",
            border: "1px solid var(--success)",
            borderRadius: "var(--radius)",
            padding: "1.5rem",
          }}>
            <h3 style={{ color: "var(--success)", marginBottom: "1rem", fontSize: "1rem" }}>
              ✅ Upload Successful
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.85rem" }}>
              <div style={resultRow}>
                <span style={{ color: "var(--text-muted)" }}>File Name</span>
                <span>{result.originalName}</span>
              </div>
              <div style={resultRow}>
                <span style={{ color: "var(--text-muted)" }}>Size</span>
                <span>{formatSize(result.size)}</span>
              </div>
              <div style={resultRow}>
                <span style={{ color: "var(--text-muted)" }}>SHA-256 Hash</span>
                <span style={{ fontFamily: "monospace", fontSize: "0.75rem", wordBreak: "break-all" }}>
                  {result.sha256Hash}
                </span>
              </div>
              <div style={resultRow}>
                <span style={{ color: "var(--text-muted)" }}>Status</span>
                <span style={{ color: "var(--success)" }}>Encrypted & Signed ✓</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              style={{ ...primaryBtn, marginTop: "1rem" }}
            >
              Go to Dashboard
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

const primaryBtn = {
  background: "var(--primary)",
  color: "white",
  border: "none",
  padding: "10px 22px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.95rem",
  fontWeight: "600",
};

const ghostBtn = {
  background: "transparent",
  color: "var(--text-muted)",
  border: "1px solid var(--border)",
  padding: "10px 22px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.95rem",
};

const resultRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "1rem",
  padding: "6px 0",
  borderBottom: "1px solid var(--border)",
};

export default UploadDocument;
