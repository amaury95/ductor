// Run: node --test src/python/judge.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { runTest, sameOutput, shortError } from "./judge.ts";

import { TestVerdict } from "../gen/exercises/coding/v1/logs_pb.ts";

const ran = { output: "7\n", error: "", failed: false, timeMs: 12 };
const example = { id: "example", input: "1", output: "7" };
/** A Python that always gives this result, and remembers how it was asked. */
const python = (result) => {
  const calls = [];

  return {
    calls,
    run: async (program, limitMs) => {
      calls.push({ ...program, limitMs });

      return { ...result, memoryKb: program.measureMemory ? 640 : null };
    },
  };
};

test("spaces and line breaks don't matter, the words and their order do", () => {
  assert.ok(sameOutput("1 2\n3\n", "1  2 3"));
  assert.ok(!sameOutput("1 2", "2 1"));
  assert.ok(!sameOutput("12", "1 2"));
  assert.ok(!sameOutput("", "0"));
});

test("a test's result has its verdict and what the tutor needs to know", async () => {
  const result = async (change) =>
    (await runTest(python({ ...ran, ...change }), "", example, {})).result;

  assert.equal((await result({})).verdict, TestVerdict.ACCEPTED);
  const wrong = await result({ output: "8\n" });

  assert.equal(wrong.verdict, TestVerdict.WRONG_ANSWER);
  assert.equal(wrong.detail, "printed 8");
  const broken = await result({
    failed: true,
    error:
      'Traceback (most recent call last):\n  File "solution.py", line 3, in <module>\n    1 / 0\nZeroDivisionError: division by zero\n',
  });

  assert.equal(broken.verdict, TestVerdict.RUNTIME_ERROR);
  assert.equal(broken.detail, "ZeroDivisionError: division by zero (line 3)");
  assert.equal(
    (await result({ failed: true, timedOut: true })).verdict,
    TestVerdict.TIME_LIMIT,
  );
  assert.equal(shortError("Stopped"), "Stopped");
});

test("memory is measured in a second run, and not after a time limit", async () => {
  const options = { limitMs: 100, measureMemory: true };
  const fine = python(ran);
  const { result } = await runTest(fine, "", example, options);

  assert.deepEqual([result.timeMs, result.memoryKb], [12, 640]);
  assert.deepEqual(
    fine.calls.map((call) => Boolean(call.measureMemory)),
    [false, true],
  );
  const slow = python({ ...ran, failed: true, timedOut: true });

  assert.equal(
    (await runTest(slow, "", example, options)).result.memoryKb,
    undefined,
  );
  assert.equal(slow.calls.length, 1);
});
