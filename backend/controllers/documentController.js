const Document = require("../models/Document");
const { encryptFile, decryptFile } = require("../utils/encryption");
const { generateHash, verifyHash } = require("../utils/hashUtils");
const { signHash, verifySignature } = require("../utils/signature");
const fs = require("fs");
const path = require("path");

const UPLOADS_DIR = path.join(__dirname, "../uploads");

// @route POST /api/documents/upload
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const originalBuffer = req.file.buffer;

    // 1. توليد SHA-256 Hash
    const hash = generateHash(originalBuffer);

    // 2. توقيع الـ Hash
    const signature = signHash(hash);

    // 3. تشفير الملف بـ AES-256
    const encryptedBuffer = encryptFile(originalBuffer);

    // 4. حفظ الملف المشفر على الـ disk
    const storedName = `${Date.now()}-${req.file.originalname}.enc`;
    const encryptedPath = path.join(UPLOADS_DIR, storedName);
    fs.writeFileSync(encryptedPath, encryptedBuffer);

    // 5. حفظ الـ metadata في MongoDB
    const document = await Document.create({
      owner: req.user.id,
      originalName: req.file.originalname,
      storedName,
      mimeType: req.file.mimetype,
      size: req.file.size,
      sha256Hash: hash,
      signature,
      encryptedPath,
    });

    res.status(201).json({
      message: "Document uploaded successfully",
      document: {
        id: document._id,
        originalName: document.originalName,
        size: document.size,
        mimeType: document.mimeType,
        sha256Hash: document.sha256Hash,
        isVerified: document.isVerified,
        createdAt: document.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/documents
const getDocuments = async (req, res) => {
  try {
    let query = {};

    // User بيشوف documents بتاعته بس
    if (req.user.role === "user") {
      query.owner = req.user.id;
    }

    const documents = await Document.find(query)
      .populate("owner", "username email")
      .populate("verifiedBy", "username")
      .sort({ createdAt: -1 });

    res.status(200).json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/documents/:id/download
const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // User يقدر يحمل documents بتاعته بس
    if (
      req.user.role === "user" &&
      document.owner.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // قراءة الملف المشفر
    const encryptedBuffer = fs.readFileSync(document.encryptedPath);

    // فك التشفير
    const decryptedBuffer = decryptFile(encryptedBuffer);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${document.originalName}"`
    );
    res.setHeader("Content-Type", document.mimeType);
    res.send(decryptedBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/documents/:id/verify
const verifyDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // قراءة وفك تشفير الملف
    const encryptedBuffer = fs.readFileSync(document.encryptedPath);
    const decryptedBuffer = decryptFile(encryptedBuffer);

    // التحقق من الـ Hash
    const hashMatch = verifyHash(decryptedBuffer, document.sha256Hash);

    // التحقق من التوقيع
    const signatureValid = verifySignature(document.sha256Hash, document.signature);

    const isIntact = hashMatch && signatureValid;

    // تحديث حالة الـ document
    document.isVerified = isIntact;
    if (isIntact && (req.user.role === "manager" || req.user.role === "admin")) {
      document.verifiedBy = req.user.id;
    }
    await document.save();

    res.status(200).json({
      documentId: document._id,
      originalName: document.originalName,
      hashMatch,
      signatureValid,
      isIntact,
      message: isIntact
        ? "Document is authentic and unmodified"
        : "Document integrity check FAILED",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/documents/:id
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    if (
      req.user.role === "user" &&
      document.owner.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // حذف الملف من الـ disk
    if (fs.existsSync(document.encryptedPath)) {
      fs.unlinkSync(document.encryptedPath);
    }

    await document.deleteOne();

    res.status(200).json({ message: "Document deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  downloadDocument,
  verifyDocument,
  deleteDocument,
};
