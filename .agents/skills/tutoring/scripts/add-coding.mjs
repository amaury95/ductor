#!/usr/bin/env node
// Adds a programming problem, as JSON from stdin. Usage: --help
import { spawnSync } from "node:child_process";

import { DEFAULT_LIMIT_MS, sameOutput } from "../../../../src/python/judge.ts";
import { addExercise, check, unique } from "./exercise.mjs";

/** Python in a browser is about three times slower than here. */
const BROWSER_SLOWDOWN = 3;

/** What the solution prints for a test, and how long it takes. */
function solve(solution, { id, input }) {
  const start = performance.now();
  const { status, stdout, stderr, error } = spawnSync(
    "python3",
    ["-I", "-c", solution],
    { input, encoding: "utf8", timeout: 60_000, maxBuffer: 2 ** 28 },
  );

  check(
    status === 0,
    `Test ${id}: the solution failed.\n${error?.message ?? stderr}`,
  );

  return { output: stdout, ms: performance.now() - start };
}

await addExercise("coding", {
  build: ({ solution, ...data }) => {
    const limit = data.timeLimitMs ?? DEFAULT_LIMIT_MS;

    check(data.problem, "The exercise has no problem.");
    check(solution, "Add your own solution, which checks the tests.");
    check(data.tests?.length > 1, "Add two or more tests.");
    check(
      unique(data.tests.map((test) => test.id)) &&
        data.tests.every(({ id }) => /^[a-z0-9-]+$/.test(id)),
      "Every test needs an id of its own: use a-z, 0-9 and - only.",
    );

    return {
      ...data,
      tests: data.tests.map((test) => {
        check(test.input !== undefined, `Test ${test.id} has no input.`);
        const { output, ms } = solve(solution, test);

        check(output.trim(), `Test ${test.id}: the solution prints nothing.`);
        check(
          test.output === undefined || sameOutput(test.output, output),
          `Test ${test.id}: the solution prints\n${output}\nbut the test expects\n${test.output}`,
        );
        check(
          ms * BROWSER_SLOWDOWN < limit,
          `Test ${test.id}: the solution takes ${Math.round(ms)} ms here and about ${BROWSER_SLOWDOWN} times as long in a browser, too close to the limit of ${limit} ms. Make the test smaller or raise timeLimitMs.`,
        );

        return { ...test, output: test.output ?? output };
      }),
    };
  },
});
