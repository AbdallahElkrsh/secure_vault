const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  deleteUser,
  getStats,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// كل الـ routes دي admin بس
router.use(protect);
router.use(authorize("admin"));

router.get("/users", getAllUsers);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/toggle", toggleUserStatus);
router.delete("/users/:id", deleteUser);
router.get("/stats", getStats);

module.exports = router;
