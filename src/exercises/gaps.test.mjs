// Checks what the gap exercises work out from their text. Run: node --test src/exercises/gaps.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { gapParts, gapsForLog, nextEmptyGap } from "./gaps.ts";

const gaps = ["x", "y", "z"].map((id) => ({ id, answer: id.toUpperCase() }));

test("a text is split at its gaps, and keeps unknown markers", () => {
  assert.deepEqual(gapParts("{{x}} 1 {{y}}{{z}} {{typo}}", gaps), [
    gaps[0],
    " 1 ",
    gaps[1],
    gaps[2],
    " {{typo}}",
  ]);
});

test("the next empty gap comes after the current one, then from the start", () => {
  assert.equal(nextEmptyGap(gaps, {}), "x");
  assert.equal(nextEmptyGap(gaps, { y: "Y" }, "x"), "z");
  assert.equal(nextEmptyGap(gaps, { z: "Z" }, "z"), "x");
  assert.equal(nextEmptyGap(gaps, { x: "a", y: "b", z: "c" }, "y"), undefined);
});

test("the log numbers the gaps, or shows a gap's question with its sentence", () => {
  const text = "One {{x}}.\n\nTwo {{y}}.";
  const log = gapsForLog(text, [gaps[0], { ...gaps[1], prompt: "Which?" }]);

  assert.equal(log.context, "One [1].\n\nTwo [2].");
  assert.deepEqual(log.describe("x"), { prompt: "Gap 1", expected: "X" });
  assert.deepEqual(log.describe("y"), {
    prompt: "Which? Two ___.",
    expected: "Y",
  });
  assert.equal(log.describe("gone"), undefined);
});
