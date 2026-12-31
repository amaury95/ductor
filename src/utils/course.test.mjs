// Checks how exercise dates are read. Run: node --test src/utils/course.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { parseExerciseDate } from "./course.ts";

test("parseExerciseDate accepts ISO date-times with a time zone only", () => {
  assert.equal(
    parseExerciseDate("2026-12-27T23:53:34Z"),
    Date.UTC(2026, 11, 27, 23, 53, 34),
  );
  assert.equal(
    parseExerciseDate("2026-12-28T00:53:34+01:00"),
    Date.UTC(2026, 11, 27, 23, 53, 34),
  );
  assert.ok(parseExerciseDate("2026-12-27T23:53:34.123Z"));
  for (const bad of [
    "",
    "2026-12-27",
    "2026-12-27T23:53:34",
    "Dec 27 2026",
    "2026-13-45T99:99:99Z",
  ])
    assert.equal(parseExerciseDate(bad), undefined, bad);
});
