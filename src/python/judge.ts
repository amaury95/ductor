import type { CodingTest } from "../gen/exercises/coding/v1/coding_pb.ts";
import type { TestResult } from "../gen/exercises/coding/v1/logs_pb.ts";
import type { Execution, Python } from "./python.ts";

import { create } from "@bufbuild/protobuf";

// Relative with its extension, so the tests can run this file directly in Node
import {
  TestResultSchema,
  TestVerdict,
} from "../gen/exercises/coding/v1/logs_pb.ts";

export const DEFAULT_LIMIT_MS = 5000;

/** Measuring memory makes a program up to about four times slower. */
const MEMORY_SLOWDOWN = 5;

/** How much of a wrong output is kept for the tutor. */
const DETAIL_LENGTH = 200;

const words = (text: string) => text.split(/\s+/).filter(Boolean);

/** Spaces and line breaks don't matter, as in programming contests. */
export function sameOutput(a: string, b: string) {
  const [x, y] = [words(a), words(b)];

  return x.length === y.length && x.every((word, i) => word === y[i]);
}

export function verdictOf(run: Execution, expected: string) {
  if (run.timedOut) return TestVerdict.TIME_LIMIT;
  if (run.failed) return TestVerdict.RUNTIME_ERROR;

  return sameOutput(run.output, expected)
    ? TestVerdict.ACCEPTED
    : TestVerdict.WRONG_ANSWER;
}

/** An error in one line: its last one, which names it, and where in the code it happened. */
export function shortError(error: string) {
  const line = [...error.matchAll(/"solution\.py", line (\d+)/g)].at(-1)?.[1];
  const name = error.trim().split("\n").at(-1) ?? "";

  return line ? `${name} (line ${line})` : name;
}

/** A test's result, with what the program printed for the learner to compare. */
export type TestRun = Execution & { test: CodingTest; result: TestResult };

/** Runs code on one test. Memory comes from a second run, so measuring it doesn't slow the first. */
export async function runTest(
  python: Pick<Python, "run">,
  code: string,
  test: CodingTest,
  { limitMs = DEFAULT_LIMIT_MS, measureMemory = false },
): Promise<TestRun> {
  const program = { code, input: test.input };
  const run = await python.run(program, limitMs);
  const verdict = verdictOf(run, test.output);
  const memory =
    measureMemory && !run.timedOut
      ? await python.run(
          { ...program, measureMemory },
          limitMs * MEMORY_SLOWDOWN,
        )
      : undefined;

  return {
    ...run,
    test,
    result: create(TestResultSchema, {
      id: test.id,
      verdict,
      timeMs: run.timeMs,
      memoryKb: memory?.memoryKb ?? undefined,
      detail:
        verdict === TestVerdict.WRONG_ANSWER
          ? `printed ${run.output.trim().slice(0, DETAIL_LENGTH) || "nothing"}`
          : verdict === TestVerdict.RUNTIME_ERROR
            ? shortError(run.error).slice(0, DETAIL_LENGTH)
            : undefined,
    }),
  };
}

/** How many tests a program passed. */
export const passed = (runs: TestRun[]) =>
  runs.filter(({ result }) => result.verdict === TestVerdict.ACCEPTED).length;
