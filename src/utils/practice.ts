import type { Log } from "../gen/exercises/progress/v1/progress_pb.ts";

// Relative with its extension, so the tests can run this file directly in Node
import { Result } from "../gen/exercises/progress/v1/progress_pb.ts";

import { itemOf } from "./progress.ts";

/*
 * What the exercises that ask items in rounds share (typing, multiple choice, concept cards): the
 * order of the items, which follows from the logs, and strict answer matching.
 */

export type PracticeOutcome = "correct" | "mistake" | "pass";

export const resultOf: Record<PracticeOutcome, Result> = {
  correct: Result.SUCCESS,
  mistake: Result.FAIL,
  pass: Result.MISSED,
};

/** A mistake or pass comes back after up to this many other prompts. */
export const RETRY_GAP = 2;

/**
 * Spaced correct typed answers in a row an item needs in one attempt before it's cleared.
 * Repeated retrieval beats a single one, but only when retrievals are spaced: answers
 * about a minute apart barely help a week later (Roediger & Butler 2011, Fig. 2).
 */
export const REQUIRED_CORRECT = 2;

/**
 * The items still to do, the current one first. A miss comes back after RETRY_GAP other items.
 *
 * With `spaced`, for typed recall, a miss also restarts the item's run of correct answers. The retry
 * comes from short-term memory, so it only sends the item to the end; each correct answer from there
 * counts, until there are REQUIRED_CORRECT. Otherwise one correct answer clears an item: choosing the
 * same option again right away would only test short-term memory.
 */
export function itemsLeft(ids: string[], logs: Log[], { spaced = false } = {}) {
  let queue = [...new Set(ids)];
  /** Correct answers in a row that count, by item. A negative one: its quick retry is still to come. */
  const runs = new Map<string, number>();

  for (const log of logs) {
    const id = itemOf(log);

    // An item can be gone from the exercise since
    if (!id || !ids.includes(id) || log.result === Result.UNSPECIFIED) continue;
    queue = queue.filter((other) => other !== id);
    if (log.result !== Result.SUCCESS) {
      queue.splice(RETRY_GAP, 0, id);
      runs.set(id, -1);
    } else if (spaced) {
      const run = (runs.get(id) ?? 0) + 1;

      runs.set(id, run);
      if (run < REQUIRED_CORRECT) queue.push(id);
    }
  }

  return queue;
}

/** Comparison is strict apart from Unicode form and whitespace; German capitalization counts. */
export function normalizeAnswer(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

/** The accepted answer the submission matches exactly, if any. */
export function matchAnswer(submitted: string, answers: string[]) {
  const given = normalizeAnswer(submitted);

  return answers.find((answer) => normalizeAnswer(answer) === given);
}

export type WordDiff = { word: string; same: boolean }[];

/**
 * Word-by-word comparison of a typed answer with the expected one (longest common
 * subsequence): which submitted words are wrong, and which expected words were missed.
 */
export function diffWords(submitted: string, expected: string) {
  const a = normalizeAnswer(submitted).split(" ").filter(Boolean);
  const b = normalizeAnswer(expected).split(" ").filter(Boolean);
  // common[i][j]: length of the longest common subsequence of a[i..] and b[j..]
  const common = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );

  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j]
          ? common[i + 1][j + 1] + 1
          : Math.max(common[i + 1][j], common[i][j + 1]);

  const submittedWords: WordDiff = [];
  const expectedWords: WordDiff = [];
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      submittedWords.push({ word: a[i++], same: true });
      expectedWords.push({ word: b[j++], same: true });
    } else if (
      j < b.length &&
      (i >= a.length || common[i][j + 1] >= common[i + 1][j])
    )
      expectedWords.push({ word: b[j++], same: false });
    else submittedWords.push({ word: a[i++], same: false });
  }

  return { submitted: submittedWords, expected: expectedWords };
}
