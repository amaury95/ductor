// Checks which course the home page opens and the links to the next exercise. Run: node --test src/utils/course.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { courses } from "../data/course.ts";
import {
  findExercise,
  latestCourse,
  nextLink,
  parseExerciseDate,
} from "./course.ts";

const course = (...exercises) => ({
  xx: [{ id: "a1", title: "A1", topics: [{ id: "t", title: "T", exercises }] }],
});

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

test("the home page opens the course with the latest date, in its own order", () => {
  const exercise = (route, date) => ({ route, date });
  const found = latestCourse({
    ...course(
      exercise("a", "2026-02-01T00:00:00Z"),
      exercise("b", "2026-01-01T00:00:00Z"),
    ),
    yy: course(
      exercise("c", "2026-01-15T00:00:00Z"),
      exercise("bad", "2099-01-01"),
    ).xx,
    empty: [],
  });

  assert.deepEqual(
    found.map(({ route }) => route),
    ["a", "b"],
  );
  assert.deepEqual(latestCourse({}), []);
});

test("dated exercises are still found by their task route", () => {
  const found = findExercise("de/a1/food-and-drink/vocabulary-1");

  assert.equal(found?.exercise.title, "Vocabulary 1 · Food and drink");
  assert.equal(found?.topic.id, "food-and-drink");
});

test("the next exercise is the one that follows, also in the next topic", () => {
  const [first, second] = courses.de[0].topics;
  const { route } = first.exercises.at(-1);
  const last = courses.de.at(-1).topics.at(-1).exercises.at(-1);

  assert.equal(nextLink(route), `/task/${second.exercises[0].route}`);
  assert.equal(nextLink(last.route), null);
  assert.equal(nextLink("de/a1/nowhere"), null);
});
