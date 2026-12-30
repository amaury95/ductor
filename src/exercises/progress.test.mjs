// Run: node --test src/exercises/progress.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { fromJson, toJson } from "@bufbuild/protobuf";

import { savedCode } from "./coding.ts";
import { gapAnswers } from "./gaps.ts";
import { itemsLeft } from "./practice.ts";
import {
  addLogs,
  countResults,
  isFinished,
  latest,
  newAttempt,
  newProgress,
} from "./progress.ts";

import {
  ProgressSchema,
  Result,
} from "../gen/exercises/progress/v1/progress_pb.ts";

const { SUCCESS, FAIL, MISSED, SUBMITTED, DRAFT } = Result;
const finished = { data: { case: "finished", value: {} } };
const typed = (itemId, result, text = "x") => ({
  result,
  data: { case: "typed", value: { itemId, text } },
});
const chosen = (itemId, option, result = DRAFT) => ({
  result,
  data: { case: "chosen", value: { itemId, option } },
});
const draft = (code) => ({
  result: DRAFT,
  data: { case: "draft", value: { code } },
});
const submission = (code, result) => ({
  result,
  data: { case: "submission", value: { code } },
});
const attempt = (...logs) => {
  const made = newAttempt();

  addLogs(made, logs);

  return made;
};
const left = (logs, options) =>
  itemsLeft(["a", "b", "c", "d"], attempt(...logs).logs, options).join("");

test("nothing saved is one attempt that started now", () => {
  const { id, attempts } = newProgress("de.a1.food");

  assert.equal(id, "de.a1.food");
  assert.equal(attempts.length, 1);
  assert.ok(attempts[0].startedAt);
  assert.deepEqual(attempts[0].logs, []);
});

test("progress reads the same after it's stored", () => {
  const progress = newProgress("x");

  addLogs(progress.attempts[0], [
    typed("a", FAIL, "der  Suppe"),
    chosen("b", undefined, MISSED),
    draft("print(1)\n"),
    finished,
  ]);
  progress.attempts.push(newAttempt());
  const stored = JSON.parse(JSON.stringify(toJson(ProgressSchema, progress)));

  assert.deepEqual(fromJson(ProgressSchema, stored), progress);
});

test("a finished attempt stays as it is", () => {
  const done = attempt(typed("a", SUCCESS), finished, finished, draft("x"));

  assert.ok(isFinished(done));
  assert.equal(done.logs.length, 2);
});

test("a new place or draft replaces the one before, and nothing else", () => {
  const { logs } = attempt(draft("1"), typed("a", FAIL), draft("2"));

  assert.deepEqual(
    logs.map(({ data }) => data.case),
    ["typed", "draft"],
  );
  assert.equal(latest(logs, "draft").code, "2");
  assert.equal(latest(logs, "bookPlace"), undefined);
});

test("one right answer clears an item, and a miss comes back after two others", () => {
  assert.equal(left([]), "abcd");
  assert.equal(left([typed("a", SUCCESS)]), "bcd");
  assert.equal(left([typed("a", FAIL)]), "bcad");
  assert.equal(left([typed("a", FAIL), typed("b", MISSED)]), "cabd");
  assert.equal(left(["a", "b", "c", "d"].map((id) => typed(id, SUCCESS))), "");
});

test("typed items need two spaced right answers, and a miss starts over", () => {
  const spaced = (...results) =>
    itemsLeft(
      ["a", "b"],
      attempt(...results.map((result) => typed("a", result))).logs,
      { spaced: true },
    ).join("");

  assert.equal(spaced(SUCCESS), "ba");
  assert.equal(spaced(SUCCESS, SUCCESS), "b");
  // The quick retry after a miss doesn't count
  assert.equal(spaced(SUCCESS, FAIL, SUCCESS, SUCCESS), "ba");
  assert.equal(spaced(SUCCESS, FAIL, SUCCESS, SUCCESS, SUCCESS), "b");
});

test("logs of items that are gone from the exercise change nothing", () => {
  assert.equal(left([typed("gone", FAIL), typed("a", SUCCESS)]), "bcd");
});

test("results are counted for all items or one, without programs", () => {
  const { logs } = attempt(
    typed("a", FAIL),
    typed("a", SUCCESS),
    typed("b", MISSED),
    chosen("c", "x"),
    submission("x", FAIL),
  );

  assert.deepEqual(countResults(logs), { correct: 1, mistakes: 1, passes: 1 });
  assert.deepEqual(countResults(logs, "a"), {
    correct: 1,
    mistakes: 1,
    passes: 0,
  });
});

test("the last choice for a gap counts, until all are graded", () => {
  const choices = [chosen("a", "x"), chosen("a", "y"), chosen("b", "z")];

  assert.deepEqual(gapAnswers(attempt(...choices, chosen("b")).logs), {
    answers: { a: "y", b: "" },
    revealed: false,
  });
  assert.ok(
    gapAnswers(attempt(...choices, chosen("a", "y", FAIL)).logs).revealed,
  );
});

test("an unsolved program goes on with its latest code, and a solved one starts over", () => {
  const failed = attempt(draft("1"), submission("1", FAIL), finished);
  const solved = attempt(draft("2"), submission("2", SUBMITTED), finished);

  assert.equal(savedCode([newAttempt()]), undefined);
  assert.equal(savedCode([failed, newAttempt()]), "1");
  assert.equal(savedCode([failed, attempt(draft(""))]), "");
  assert.equal(savedCode([failed, solved, newAttempt()]), undefined);
  assert.equal(savedCode([solved, attempt(submission("3", FAIL))]), "3");
});
