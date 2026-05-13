const express = require("express");
const router = express.Router();
const {
  uploadDocument,
  getDocuments,
  downloadDocument,
  verifyDocument,
  deleteDocument,
} = require("../controllers/documentController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");

// كل الـ routes محتاجة authentication
router.use(protect);

router.post("/upload", upload.single("document"), uploadDocument);
router.get("/", getDocuments);
router.get("/:id/download", downloadDocument);
router.get("/:id/verify", verifyDocument);
router.delete("/:id", deleteDocument);

module.exports = router;
