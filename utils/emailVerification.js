import { createHash, randomBytes } from "node:crypto";

export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

export const createEmailVerificationToken = () => randomBytes(32).toString("hex");

export const hashEmailVerificationToken = (token) =>
  createHash("sha256").update(token).digest("hex");
