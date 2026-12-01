import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createEmailVerificationToken,
  hashEmailVerificationToken,
} from "../utils/emailVerification.js";

test("email verification tokens are random hex values stored as hashes", () => {
  const token = createEmailVerificationToken();
  const secondToken = createEmailVerificationToken();
  const hash = hashEmailVerificationToken(token);

  assert.match(token, /^[a-f0-9]{64}$/);
  assert.notEqual(token, secondToken);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, token);
  assert.equal(hashEmailVerificationToken(token), hash);
});
