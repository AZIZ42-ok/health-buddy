import { Buffer } from "node:buffer";
import process from "node:process";
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;

const getEncryptionKey = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured to protect two-factor secrets.");
  }
  return createHmac("sha256", process.env.JWT_SECRET)
    .update("healthybuddy-two-factor-encryption")
    .digest();
};

const decodeBase32 = (value) => {
  let bits = "";
  for (const character of value.replace(/=+$/, "").toUpperCase()) {
    const digit = BASE32_ALPHABET.indexOf(character);
    if (digit === -1) throw new Error("Invalid base32 secret.");
    bits += digit.toString(2).padStart(5, "0");
  }

  const bytes = [];
  for (let offset = 0; offset + 8 <= bits.length; offset += 8) {
    bytes.push(parseInt(bits.slice(offset, offset + 8), 2));
  }
  return Buffer.from(bytes);
};

const encodeBase32 = (value) => {
  let bits = "";
  for (const byte of value) bits += byte.toString(2).padStart(8, "0");

  let encoded = "";
  for (let offset = 0; offset < bits.length; offset += 5) {
    encoded += BASE32_ALPHABET[
      parseInt(bits.slice(offset, offset + 5).padEnd(5, "0"), 2)
    ];
  }
  return encoded;
};

const generateTotp = (secret, counter) => {
  if (counter < 0) return "";
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", decodeBase32(secret))
    .update(counterBuffer)
    .digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const number = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(number % 1_000_000).padStart(6, "0");
};

export const generateTotpSecret = () => encodeBase32(randomBytes(20));

export const getTotpCounter = (secret, code, now = Date.now()) => {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
  const counter = Math.floor(now / 1000 / STEP_SECONDS);
  const supplied = Buffer.from(code);

  for (let offset = -1; offset <= 1; offset += 1) {
    const candidateCounter = counter + offset;
    if (candidateCounter < 0) continue;
    const expected = Buffer.from(generateTotp(secret, candidateCounter));
    if (timingSafeEqual(supplied, expected)) return candidateCounter;
  }
  return null;
};

export const verifyTotpCode = (secret, code, now = Date.now()) =>
  getTotpCounter(secret, code, now) !== null;

export const encryptTotpSecret = (secret) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");
};

export const decryptTotpSecret = (encryptedSecret) => {
  const parts = encryptedSecret.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw new Error("Stored two-factor secret is invalid.");
  }

  const [iv, authTag, ciphertext] = parts.map((part) => Buffer.from(part, "base64url"));
  if (iv.length !== 12 || authTag.length !== 16 || ciphertext.length === 0) {
    throw new Error("Stored two-factor secret is invalid.");
  }

  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
};
