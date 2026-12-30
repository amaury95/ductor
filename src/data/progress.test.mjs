// Checks that progress saved before the schema existed is read in full. Run: node --test src/data/progress.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { toJson } from "@bufbuild/protobuf";

import { formatLog } from "../exercises/log.ts";
import { readProgress } from "../exercises/savedProgress.ts";
import { AudioProgressSchema } from "../gen/exercises/study/v1/audio_progress_pb.ts";
import { BookProgressSchema } from "../gen/exercises/study/v1/book_progress_pb.ts";
import { MultipleChoiceProgressSchema } from "../gen/exercises/choice/v1/multiple_choice_progress_pb.ts";
import { ConceptCardsProgressSchema } from "../gen/exercises/self_check/v1/concept_cards_progress_pb.ts";
import { ExplanationProgressSchema } from "../gen/exercises/study/v1/explanation_progress_pb.ts";
import { GapChoiceProgressSchema } from "../gen/exercises/choice/v1/gap_choice_progress_pb.ts";
import { GapBankProgressSchema } from "../gen/exercises/choice/v1/gap_bank_progress_pb.ts";
import { LettersProgressSchema } from "../gen/exercises/study/v1/letters_progress_pb.ts";
import { TypingProgressSchema } from "../gen/exercises/typing/v1/typing_progress_pb.ts";

const at = "2026-12-28T20:41:05.123Z";
const later = "2026-12-29T08:00:00.500Z";
const counts = { correct: 3, mistakes: 1, passes: 2 };
const round = { currentId: "a", queue: ["b"], completed: true, totals: counts };
const attempts = [
  { at, outcome: "mistake", id: "a", answer: "der  Suppe" },
  { at, outcome: "pass", id: "b" },
  { at, outcome: "correct", id: "a", answer: "die Suppe" },
  { at: later, outcome: "restart" },
];

/** Progress as the app saved it before the schema, for every type. */
const saved = [
  [
    LettersProgressSchema,
    { lastLetter: "Ä", log: [{ at, outcome: "viewed", id: "Ä" }] },
  ],
  [
    ExplanationProgressSchema,
    {
      readAt: at,
      log: [
        { at, outcome: "read" },
        { at, outcome: "unread" },
      ],
    },
  ],
  [
    AudioProgressSchema,
    {
      position: 13.337,
      playing: true,
      finishedAt: at,
      log: [{ at, outcome: "listened" }],
    },
  ],
  [
    BookProgressSchema,
    {
      cfi: "epubcfi(/6/4)",
      page: 12,
      pages: 96,
      chapter: "1. Meetings",
      readAt: at,
      log: [{ at, outcome: "reached", id: "page 12 of 96" }],
    },
  ],
  ...[TypingProgressSchema, ConceptCardsProgressSchema].map((schema) => [
    schema,
    {
      items: { a: counts },
      round: { ...round, hits: { a: 0, b: 1 } },
      log: attempts,
    },
  ]),
  [
    MultipleChoiceProgressSchema,
    { items: { a: counts }, round, log: attempts },
  ],
];

/** The same progress with the outcomes' Protobuf names, the only thing that may change. */
const renamed = (progress) => ({
  ...progress,
  log: progress.log.map((entry) => ({
    ...entry,
    outcome: `LOG_OUTCOME_${entry.outcome.toUpperCase()}`,
  })),
});

for (const [schema, progress] of saved)
  test(`${schema.name}: nothing from before the schema is lost`, () => {
    const json = toJson(schema, readProgress(schema, progress));

    assert.deepEqual(json, renamed(progress));
    // Once saved again, it reads the same
    assert.deepEqual(toJson(schema, readProgress(schema, json)), json);
  });

test("vocabulary counts saved under `words` are kept", () => {
  const round1 = { ...round, hits: { a: 0, b: 1 } };
  const read = (progress) =>
    toJson(TypingProgressSchema, readProgress(TypingProgressSchema, progress));

  assert.deepEqual(
    read({ words: { a: counts }, round: round1, log: attempts }),
    read({ items: { a: counts }, round: round1, log: attempts }),
  );
  assert.deepEqual(read({ words: { a: counts } }).items, { a: counts });
});

test("a cloze exercise saved before the reveal existed keeps its counts and log", () => {
  for (const schema of [GapChoiceProgressSchema, GapBankProgressSchema]) {
    const read = readProgress(schema, {
      items: { a: counts },
      round: { ...round, resolvedIds: ["a"] },
      log: attempts,
    });

    assert.equal(read.items.a.correct, 3);
    assert.equal(read.log.length, attempts.length);
    assert.deepEqual([read.answers, read.revealed], [{}, false]);
  }
});

test("nothing saved is empty progress", () => {
  for (const nothing of [undefined, null, "text", []])
    assert.deepEqual(readProgress(LettersProgressSchema, nothing).log, []);
});

test("a damaged part is left out and the rest is kept", () => {
  const progress = readProgress(TypingProgressSchema, {
    words: { a: counts, b: { correct: -1 }, c: "x" },
    round: { queue: 5 },
    log: [
      attempts[0],
      null,
      { at: "yesterday", outcome: "pass" },
      { outcome: "pass" },
      { at, outcome: "invented" },
      attempts[1],
    ],
    unknown: 1,
  });

  assert.deepEqual(Object.keys(progress.items), ["a"]);
  assert.equal(progress.items.a.correct, 3);
  assert.equal(progress.round, undefined);
  assert.deepEqual(
    progress.log.map((entry) => entry.id),
    ["a", "b"],
  );
});

test("the copied log keeps the format the progress skill imports", () => {
  const { log } = readProgress(TypingProgressSchema, {
    log: attempts.slice(0, 3),
  });
  const text = formatLog({
    title: "T",
    entries: log,
    describe: (id) => ({ prompt: `Task ${id}`, expected: `Right ${id}` }),
    record: counts,
    exportedAt: new Date(2026, 11, 30, 9, 5),
  });

  assert.match(text, /^Exported: 2026-12-30 09:05$/m);
  assert.match(
    text,
    /^In this log: 1 correct, 1 mistake, 1 passed \(33% accuracy\)$/m,
  );
  assert.match(text, /^Round 1, first try: 0\/2 items right$/m);
  assert.match(
    text,
    /^1\. 2026-12-28 \d\d:41 {2}Mistake\n {3}Task: {5}Task a\n {3}Answer: {3}der Suppe\n {3}Expected: Right a$/m,
  );
  assert.match(
    text,
    /^2\. 2026-12-28 \d\d:41 {2}Passed\n {3}Task: {5}Task b\n {3}Expected: Right b$/m,
  );
});
