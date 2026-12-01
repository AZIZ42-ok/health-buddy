import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import User from "../models/User.js";
import { sendVerificationEmail } from "../utils/email.js";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import PasswordResetToken from "../models/PasswordResetToken.js";
import { sendPasswordResetEmail } from "../utils/email.js";
import PendingRegistration from "../models/PendingRegistration.js";
import {
  decryptTotpSecret,
  encryptTotpSecret,
  generateTotpSecret,
  getTotpCounter,
} from "../utils/twoFactor.js";
import {
  createEmailVerificationToken,
  EMAIL_VERIFICATION_TTL_MS,
  hashEmailVerificationToken,
} from "../utils/emailVerification.js";

const createToken = (id) =>
  jwt.sign({ id, purpose: "access" }, process.env.JWT_SECRET, { expiresIn: "7d" });

const getUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  token: createToken(user._id),
});

// POST /api/auth/signup
export const signup = async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body || {};

    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedName || !normalizedEmail || typeof password !== "string") {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    // Check whether an actual account already exists.
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Hash password before storing temporary registration.
    const passwordHash = await bcrypt.hash(password, 10);

    const verificationToken = createEmailVerificationToken();

    // Store details in PendingRegistration, NOT User.
    await PendingRegistration.findOneAndUpdate(
      { email: normalizedEmail },
      {
        name: normalizedName,
        email: normalizedEmail,
        passwordHash,
        age,
        gender,
        emailVerificationTokenHash:
          hashEmailVerificationToken(verificationToken),
        emailVerificationExpires: new Date(
          Date.now() + EMAIL_VERIFICATION_TTL_MS
        ),
      },
      { upsert: true, new: true, runValidators: true }
    );

    try {
      await sendVerificationEmail(normalizedEmail, verificationToken);
    } catch (err) {
      console.error("Verification email could not be sent:", err.message);

      return res.status(503).json({
        code: "VERIFICATION_EMAIL_UNAVAILABLE",
        emailVerificationRequired: true,
        message: "Your verification email could not be sent. Please try again.",
      });
    }

    return res.status(201).json({
      emailVerificationRequired: true,
      message: "Check your inbox for a link to verify your email address.",
    });

  } catch (err) {
    console.error("Signup failed:", err);

    return res.status(500).json({
      message: "Unable to create registration",
    });
  }
};


// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string") {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email address before signing in.",
      });
    }

    if (user.twoFactorEnabled) {
      return res.json({
        requiresTwoFactor: true,
        challengeToken: jwt.sign(
          { id: user._id, purpose: "two_factor_login" },
          process.env.JWT_SECRET,
          { expiresIn: "5m", jwtid: randomBytes(16).toString("hex") }
        ),
      });
    }

    return res.json(getUserResponse(user));

  } catch (err) {
    console.error("Login failed:", err);
    return res.status(500).json({
      message: "Unable to log in",
    });
  }
};

// POST /api/auth/verify-email
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body || {};

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        message: "A valid email verification link is required",
      });
    }

    const pending = await PendingRegistration.findOne({
      emailVerificationTokenHash: hashEmailVerificationToken(token),
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!pending) {
      return res.status(400).json({
        message: "This verification link is invalid or expired. Request a new one.",
      });
    }

    // Make sure this email has not already been registered.
    const existingUser = await User.findOne({ email: pending.email });

    if (existingUser) {
      await PendingRegistration.deleteOne({ _id: pending._id });

      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // Create the actual user only after successful verification.
    const user = new User({
      name: pending.name,
      email: pending.email,
      password: pending.passwordHash,
      emailVerified: true,
      age: pending.age,
      gender: pending.gender,
    });

    // Password is already hashed in PendingRegistration.
    user.$locals.passwordAlreadyHashed = true;

    await user.save();

    // Remove temporary registration.
    await PendingRegistration.deleteOne({ _id: pending._id });

    return res.json({
      message: "Your email is verified. Your account has been created. You can now sign in.",
    });

  } catch (err) {
    console.error("Email verification failed:", err);

    if (err.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      message: "Unable to verify your email address",
    });
  }
};

// POST /api/auth/resend-verification
export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body || {};

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const pending = await PendingRegistration.findOne({
      email: normalizedEmail,
    });

    if (pending) {
      const token = createEmailVerificationToken();

      pending.emailVerificationTokenHash =
        hashEmailVerificationToken(token);

      pending.emailVerificationExpires = new Date(
        Date.now() + EMAIL_VERIFICATION_TTL_MS
      );

      await pending.save();

      await sendVerificationEmail(normalizedEmail, token);
    }

    return res.json({
      message: "If a registration needs verification, a new email has been sent.",
    });

  } catch (err) {
    console.error("Unable to resend verification email:", err);

    return res.status(500).json({
      message: "Unable to process the verification email request",
    });
  }
};

// POST /api/auth/verify-2fa
export const verifyTwoFactorLogin = async (req, res) => {
  try {
    const { challengeToken, code } = req.body || {};
    if (typeof challengeToken !== "string" || typeof code !== "string") {
      return res.status(400).json({ message: "A login challenge and 6-digit code are required" });
    }

    let challenge;
    try {
      challenge = jwt.verify(challengeToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Login challenge is invalid or expired" });
    }
    if (challenge.purpose !== "two_factor_login" || !challenge.id) {
      return res.status(401).json({ message: "Login challenge is invalid" });
    }

    const user = await User.findById(challenge.id).select("+twoFactorSecret");
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      return res.status(401).json({ message: "Two-factor login is no longer available" });
    }

    if (user.twoFactorLockedUntil && user.twoFactorLockedUntil > new Date()) {
      return res.status(429).json({ message: "Too many incorrect codes. Try again later." });
    }

    const counter = getTotpCounter(decryptTotpSecret(user.twoFactorSecret), code);
    if (counter === null || counter <= user.twoFactorLastUsedStep) {
      user.twoFactorFailedAttempts += 1;
      if (user.twoFactorFailedAttempts >= 5) {
        user.twoFactorFailedAttempts = 0;
        user.twoFactorLockedUntil = new Date(Date.now() + 10 * 60 * 1000);
      }
      await user.save();
      return res.status(401).json({ message: "The authenticator code is incorrect or expired" });
    }

    user.twoFactorFailedAttempts = 0;
    user.twoFactorLockedUntil = null;
    user.twoFactorLastUsedStep = counter;
    await user.save();
    return res.json(getUserResponse(user));
  } catch (err) {
    console.error("Two-factor login failed:", err.name);
    return res.status(500).json({ message: "Unable to verify the authenticator code" });
  }
};

// GET /api/auth/2fa/status
export const getTwoFactorStatus = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("twoFactorEnabled");
    if (!user) return res.status(404).json({ message: "Account not found" });
    return res.json({ enabled: user.twoFactorEnabled });
  } catch (err) {
    console.error("Unable to load two-factor status:", err.name);
    return res.status(500).json({ message: "Unable to load security settings" });
  }
};

// POST /api/auth/2fa/setup
export const setupTwoFactor = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "Account not found" });
    if (user.twoFactorEnabled) {
      return res.status(409).json({ message: "Two-factor authentication is already enabled" });
    }

    const secret = generateTotpSecret();
    user.pendingTwoFactorSecret = encryptTotpSecret(secret);
    user.pendingTwoFactorExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const label = encodeURIComponent(`Health Buddy:${user.email}`);
    const issuer = encodeURIComponent("Health Buddy");
    return res.json({
      secret,
      otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`,
      expiresIn: 600,
    });
  } catch (err) {
    console.error("Two-factor setup failed:", err.name);
    return res.status(500).json({ message: "Unable to set up two-factor authentication" });
  }
};

// POST /api/auth/2fa/enable
export const enableTwoFactor = async (req, res) => {
  try {
    const { code } = req.body || {};
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: "Enter the 6-digit code from your authenticator app" });
    }

    const user = await User.findById(req.userId)
      .select("+pendingTwoFactorSecret +pendingTwoFactorExpires");
    if (!user) return res.status(404).json({ message: "Account not found" });
    if (!user.pendingTwoFactorSecret || !user.pendingTwoFactorExpires ||
        user.pendingTwoFactorExpires <= new Date()) {
      return res.status(410).json({ message: "Setup expired. Start setup again." });
    }

    const counter = getTotpCounter(
      decryptTotpSecret(user.pendingTwoFactorSecret),
      code
    );
    if (counter === null || counter <= user.twoFactorLastUsedStep) {
      return res.status(401).json({ message: "The authenticator code is incorrect or expired" });
    }

    user.twoFactorSecret = user.pendingTwoFactorSecret;
    user.twoFactorEnabled = true;
    user.twoFactorLastUsedStep = counter;
    user.pendingTwoFactorSecret = undefined;
    user.pendingTwoFactorExpires = undefined;
    await user.save();
    return res.json({ enabled: true });
  } catch (err) {
    console.error("Enabling two-factor authentication failed:", err.name);
    return res.status(500).json({ message: "Unable to enable two-factor authentication" });
  }
};

// POST /api/auth/2fa/disable
export const disableTwoFactor = async (req, res) => {
  try {
    const { code } = req.body || {};
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: "Enter the 6-digit code from your authenticator app" });
    }

    const user = await User.findById(req.userId).select("+twoFactorSecret");
    if (!user) return res.status(404).json({ message: "Account not found" });
    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      return res.status(409).json({ message: "Two-factor authentication is not enabled" });
    }

    const counter = getTotpCounter(decryptTotpSecret(user.twoFactorSecret), code);
    if (counter === null || counter <= user.twoFactorLastUsedStep) {
      return res.status(401).json({ message: "The authenticator code is incorrect or expired" });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.pendingTwoFactorSecret = undefined;
    user.pendingTwoFactorExpires = undefined;
    user.twoFactorFailedAttempts = 0;
    user.twoFactorLockedUntil = null;
    user.twoFactorLastUsedStep = -1;
    await user.save();
    return res.json({ enabled: false });
  } catch (err) {
    console.error("Disabling two-factor authentication failed:", err.name);
    return res.status(500).json({ message: "Unable to disable two-factor authentication" });
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await User.findOne({
      email,
      emailVerified: true,
    });

    console.log("Password reset account found:", Boolean(user));

    // Always return the same response to prevent revealing registered emails.
    const message =
      "If an account exists with that email, a password reset link will be sent.";

    if (!user) {
      return res.json({ message });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await PasswordResetToken.deleteMany({ userId: user._id });

    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    try {
      
      console.log("Reset email recipient:", user.email);

const emailInfo = await sendPasswordResetEmail(user.email, token);

console.log("Reset email sending completed:", emailInfo);

    } catch (emailError) {
      await PasswordResetToken.deleteOne({ tokenHash });
      throw emailError;
    }

    return res.json({ message });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      message: "Unable to process your request. Please try again.",
    });
  }
};


// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body || {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "A valid reset token and a password of at least 8 characters are required.",
      });
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const resetRecord = await PasswordResetToken.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json({
        message: "This password reset link is invalid or has expired.",
      });
    }

    const user = await User.findById(resetRecord.userId);

    if (!user) {
      await PasswordResetToken.deleteOne({ _id: resetRecord._id });
      return res.status(400).json({
        message: "This password reset link is invalid or has expired.",
      });
    }

    user.password = password;
    await user.save();

    // Delete all outstanding reset links for this user.
    await PasswordResetToken.deleteMany({ userId: user._id });

    return res.json({
      message: "Your password has been reset successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      message: "Unable to reset your password. Please try again.",
    });
  }
};