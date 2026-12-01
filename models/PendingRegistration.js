import mongoose from "mongoose";

const pendingRegistrationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    emailVerificationTokenHash: {
      type: String,
      required: true,
    },
    emailVerificationExpires: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Automatically remove expired registrations.
pendingRegistrationSchema.index(
  { emailVerificationExpires: 1 },
  { expireAfterSeconds: 0 }
);

const PendingRegistration = mongoose.model(
  "PendingRegistration",
  pendingRegistrationSchema
);

export default PendingRegistration;