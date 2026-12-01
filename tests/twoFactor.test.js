import assert from "node:assert/strict";
import { test } from "node:test";
import { decryptTotpSecret, encryptTotpSecret, getTotpCounter, generateTotpSecret } from "../utils/twoFactor.js";
import process from "node:process";

test("validates RFC 6238 SHA-1 TOTP values", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(getTotpCounter(secret, "287082", 59_000), 1);
  assert.equal(getTotpCounter(secret, "123456", 59_000), null);
  assert.equal(getTotpCounter(secret, "28782", 59_000), null);
});

test("creates random base32 secrets and encrypts them at rest", () => {
  process.env.JWT_SECRET = "test-only-jwt-secret";
  const secret = generateTotpSecret();
  const encrypted = encryptTotpSecret(secret);

  assert.match(secret, /^[A-Z2-7]+$/);
  assert.notEqual(encrypted, secret);
  assert.equal(decryptTotpSecret(encrypted), secret);
});
