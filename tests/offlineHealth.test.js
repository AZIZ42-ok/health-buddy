import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getOfflineHealthGuidance,
  isEmergencyQuestion,
} from "../utils/offlineHealthService.js";

test("offline guidance covers common minor health concerns", () => {
  const cases = [
    ["How should I clean a small cut?", /Minor cuts and scrapes/i],
    ["What should I do for a small burn?", /Burns/i],
    ["I have been vomiting", /Nausea and vomiting/i],
    ["What can help a sore throat?", /Sore throat/i],
    ["My lower back hurts", /Back pain/i],
  ];

  for (const [question, expectedHeading] of cases) {
    const answer = getOfflineHealthGuidance([
      { role: "user", content: question },
    ]);

    assert.match(answer, expectedHeading);
    assert.match(answer, /not a diagnosis/i);
  }
});

test("emergency symptoms take priority over ordinary offline topics", () => {
  assert.equal(isEmergencyQuestion("I have a burn and can't breathe"), true);
  assert.match(
    getOfflineHealthGuidance([
      { role: "user", content: "I have a burn and can't breathe" },
    ]),
    /Possible medical emergency/i
  );
});
