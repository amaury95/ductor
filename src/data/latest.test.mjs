// Checks the home page's "latest tasks" selector and the links to the next exercise. Run: node --test src/data/latest.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  courses,
  findExercise,
  latestExercises,
  nextLink,
  parseExerciseDate,
} from "./course.ts";

const course = (...exercises) => ({
  xx: [{ id: "a1", title: "A1", topics: [{ id: "t", title: "T", exercises }] }],
});
const routes = (found) => found.map((f) => f.exercise.route);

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
    undefined,
    "",
    "2026-12-27",
    "2026-12-27T23:53:34",
    "Dec 27 2026",
    "2026-13-45T99:99:99Z",
  ])
    assert.equal(parseExerciseDate(bad), undefined, String(bad));
});

test("no dated exercises gives no latest exercises", () => {
  assert.deepEqual(latestExercises(course({ title: "a", route: "a" })), []);
  assert.deepEqual(latestExercises({}), []);
});

test("returns every exercise sharing the maximum valid date, in course order", () => {
  const found = latestExercises(
    course(
      { title: "old", route: "old", date: "2026-01-01T00:00:00Z" },
      { title: "new1", route: "new1", date: "2026-02-01T00:00:00Z" },
      { title: "none", route: "none" },
      { title: "bad", route: "bad", date: "2099-01-01" },
      { title: "new2", route: "new2", date: "2026-02-01T01:00:00+01:00" },
    ),
  );

  assert.deepEqual(routes(found), ["new1", "new2"]);
  assert.equal(found[0].language, "xx");
  assert.equal(found[0].topic.id, "t");
});

test("every date in the courses is valid, and the home page has an exercise", () => {
  const dates = Object.values(courses)
    .flat()
    .flatMap((level) => level.topics)
    .flatMap((topic) => topic.exercises)
    .flatMap((exercise) => exercise.date ?? []);

  for (const date of dates)
    assert.notEqual(parseExerciseDate(date), undefined, date);
  assert.ok(latestExercises().length > 0);
});

test("dated exercises are still found by their task route", () => {
  const found = findExercise("de/a1/food-and-drink/vocabulary-1");

  assert.equal(found?.exercise.title, "Vocabulary 1 · Food and drink");
  assert.equal(found?.topic.id, "food-and-drink");
});

test("the next exercise is the one that follows, also in the next topic, or the one chosen", () => {
  const [first, second] = courses.de[0].topics;
  const { route } = first.exercises.at(-1);
  const last = courses.de.at(-1).topics.at(-1).exercises.at(-1);

  assert.equal(nextLink(route), `/task/${second.exercises[0].route}`);
  assert.equal(nextLink(last.route), null);
  assert.equal(nextLink("de/a1/nowhere"), null);
  last.next = route;
  assert.equal(nextLink(last.route), `/task/${route}`);
  delete last.next;
});

test("every chosen next exercise exists", () => {
  for (const { next } of Object.values(courses)
    .flat()
    .flatMap((level) => level.topics)
    .flatMap((topic) => topic.exercises))
    if (next) assert.ok(findExercise(next), next);
});
