// Checks the course data. Run: node --test src/data/course.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { parseExerciseDate } from "../utils/course.ts";

import { courses } from "./course.ts";

test("every exercise has a valid date", () => {
  const exercises = Object.values(courses)
    .flat()
    .flatMap((level) => level.topics)
    .flatMap((topic) => topic.exercises);

  for (const { route, date } of exercises)
    assert.ok(date && parseExerciseDate(date), route);
});
