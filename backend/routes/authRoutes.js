const express = require("express");
const router = express.Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");
const {
  register,
  login,
  setup2FA,
  verify2FA,
  disable2FA,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Local Auth
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);

// 2FA
router.post("/2fa/setup", protect, setup2FA);
router.post("/2fa/verify", verify2FA);
router.post("/2fa/disable", protect, disable2FA);

// GitHub OAuth
router.get("/github", passport.authenticate("github", { scope: ["user:email"] }));
router.get(
  "/github/callback",
  passport.authenticate("github", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.redirect(`${process.env.CLIENT_URL}/oauth/callback?token=${token}`);
  }
);

// Google OAuth
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login" }),
  (req, res) => {
    const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.redirect(`${process.env.CLIENT_URL}/oauth/callback?token=${token}`);
  }
);

module.exports = router;
