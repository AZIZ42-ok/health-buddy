import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    emailVerified: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    age: { type: Number },
    gender: { type: String, enum: ["male", "female", "other"] },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    pendingTwoFactorSecret: { type: String, select: false },
    pendingTwoFactorExpires: { type: Date, select: false },
    twoFactorFailedAttempts: { type: Number, default: 0 },
    twoFactorLockedUntil: { type: Date, default: null },
    twoFactorLastUsedStep: { type: Number, default: -1 },
  },
  { timestamps: true }
);

// Hash password before saving unless it is already hashed.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  if (this.$locals.passwordAlreadyHashed) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Check a password during login
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;