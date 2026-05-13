import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import documentService from "../services/documentService";

const VerifyDocument = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);
  const [results, setResults] = useState({});

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await documentService.getAll();
        setDocuments(data);
      } catch {
        toast.error("Failed to load documents");
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const handleVerify = async (id) => {
    setVerifying(id);
    try {
      const result = await documentService.verify(id);
      setResults((prev) => ({ ...prev, [id]: result }));
      toast[result.isIntact ? "success" : "error"](
        result.isIntact ? "Document is authentic!" : "Document has been tampered!"
      );
    } catch {
      toast.error("Verification failed");
    } finally {
      setVerifying(null);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Navbar />

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1rem" }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "0.5rem" }}>
          🔍 Verify Documents
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "2rem" }}>
          Verify document integrity using SHA-256 hash and RSA digital signature
        </p>

        {/* How it works */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "1.25rem",
          marginBottom: "2rem",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}>
          {[
            { icon: "1️⃣", title: "Decrypt File", desc: "AES-256 decryption applied" },
            { icon: "2️⃣", title: "Compute Hash", desc: "SHA-256 hash recalculated" },
            { icon: "3️⃣", title: "Compare Hash", desc: "Compared with stored hash" },
            { icon: "4️⃣", title: "Verify Signature", desc: "RSA signature validated" },
          ].map((step, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.5rem" }}>{step.icon}</div>
              <p style={{ fontWeight: "600", fontSize: "0.85rem", marginTop: "4px" }}>{step.title}</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Documents List */}
        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading documents...</p>
        ) : documents.length === 0 ? (
          <div style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "3rem",
            textAlign: "center",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📭</div>
            <p style={{ color: "var(--text-muted)" }}>No documents to verify</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {documents.map((doc) => (
              <div
                key={doc._id}
                style={{
                  background: "var(--bg-card)",
                  border: `1px solid ${
                    results[doc._id]
                      ? results[doc._id].isIntact
                        ? "var(--success)"
                        : "var(--danger)"
                      : "var(--border)"
                  }`,
                  borderRadius: "var(--radius)",
                  padding: "1.25rem",
                }}
              >
                {/* Doc Info */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <p style={{ fontWeight: "600" }}>📄 {doc.originalName}</p>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px", fontFamily: "monospace" }}>
                      {doc.sha256Hash?.slice(0, 40)}...
                    </p>
                  </div>
                  <button
                    onClick={() => handleVerify(doc._id)}
                    disabled={verifying === doc._id}
                    style={{
                      background: "var(--primary)22",
                      color: "var(--primary-light)",
                      border: "1px solid var(--primary)44",
                      padding: "8px 18px",
                      borderRadius: "8px",
                      cursor: verifying === doc._id ? "not-allowed" : "pointer",
                      fontSize: "0.875rem",
                      fontWeight: "600",
                      opacity: verifying === doc._id ? 0.6 : 1,
                    }}
                  >
                    {verifying === doc._id ? "Verifying..." : "🔍 Verify"}
                  </button>
                </div>

                {/* Result */}
                {results[doc._id] && (
                  <div style={{
                    marginTop: "1rem",
                    padding: "1rem",
                    background: "var(--bg-input)",
                    borderRadius: "8px",
                    fontSize: "0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-muted)" }}>Overall Status</span>
                      <span style={{ color: results[doc._id].isIntact ? "var(--success)" : "var(--danger)", fontWeight: "700" }}>
                        {results[doc._id].isIntact ? "✅ AUTHENTIC" : "❌ TAMPERED"}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-muted)" }}>Hash Match</span>
                      <span style={{ color: results[doc._id].hashMatch ? "var(--success)" : "var(--danger)" }}>
                        {results[doc._id].hashMatch ? "✅ Match" : "❌ Mismatch"}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "var(--text-muted)" }}>Digital Signature</span>
                      <span style={{ color: results[doc._id].signatureValid ? "var(--success)" : "var(--danger)" }}>
                        {results[doc._id].signatureValid ? "✅ Valid" : "❌ Invalid"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyDocument;
