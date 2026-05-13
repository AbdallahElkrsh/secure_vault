import { useState } from "react";
import documentService from "../services/documentService";
import { toast } from "react-toastify";

const DocumentCard = ({ doc, onDelete, onVerify }) => {
  const [loading, setLoading] = useState(false);

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (date) => new Date(date).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });

  const handleDownload = async () => {
    try {
      setLoading(true);
      await documentService.download(doc._id, doc.originalName);
      toast.success("Download started");
    } catch {
      toast.error("Download failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      await documentService.delete(doc._id);
      toast.success("Document deleted");
      onDelete(doc._id);
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "1.25rem",
      display: "flex",
      flexDirection: "column",
      gap: "0.75rem",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontWeight: "600", fontSize: "0.95rem", wordBreak: "break-all" }}>
            📄 {doc.originalName}
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
            {formatSize(doc.size)} • {doc.mimeType}
          </p>
        </div>
        <span style={{
          fontSize: "0.75rem",
          padding: "3px 10px",
          borderRadius: "999px",
          background: doc.isVerified ? "#22c55e22" : "#ef444422",
          color: doc.isVerified ? "var(--success)" : "var(--danger)",
          whiteSpace: "nowrap",
        }}>
          {doc.isVerified ? "✓ Verified" : "✗ Modified"}
        </span>
      </div>

      {/* Hash */}
      <div style={{
        background: "var(--bg-input)",
        borderRadius: "6px",
        padding: "8px 12px",
        fontSize: "0.72rem",
        color: "var(--text-muted)",
        fontFamily: "monospace",
        wordBreak: "break-all",
      }}>
        SHA-256: {doc.sha256Hash}
      </div>

      {/* Meta */}
      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
        <span>Uploaded: {formatDate(doc.createdAt)}</span>
        {doc.owner?.username && (
          <span style={{ marginLeft: "1rem" }}>By: {doc.owner.username}</span>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button onClick={handleDownload} disabled={loading} style={btnStyle("var(--primary)")}>
          ⬇ Download
        </button>
        <button onClick={() => onVerify(doc._id)} style={btnStyle("var(--warning)")}>
          🔍 Verify
        </button>
        <button onClick={handleDelete} style={btnStyle("var(--danger)")}>
          🗑 Delete
        </button>
      </div>
    </div>
  );
};

const btnStyle = (color) => ({
  background: color + "22",
  color: color,
  border: `1px solid ${color}44`,
  padding: "6px 14px",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "0.82rem",
  fontWeight: "500",
});

export default DocumentCard;
