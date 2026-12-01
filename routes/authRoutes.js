import express from "express";
import {
  disableTwoFactor,
  enableTwoFactor,
  forgotPassword,
  getTwoFactorStatus,
  login,
  resendVerificationEmail,
  resetPassword,
  setupTwoFactor,
  signup,
  verifyEmail,
  verifyTwoFactorLogin,
} from "../controllers/authController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);
router.post("/verify-2fa", verifyTwoFactorLogin);
router.get("/2fa/status", requireAuth, getTwoFactorStatus);
router.post("/2fa/setup", requireAuth, setupTwoFactor);
router.post("/2fa/enable", requireAuth, enableTwoFactor);
router.post("/2fa/disable", requireAuth, disableTwoFactor);

export default router;