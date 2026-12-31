import type { CodingTest } from "@/gen/exercises/coding/v1/coding_pb";
import type { TestRun } from "@/python/judge";
import type { Execution, Python } from "@/python/python";

import { useEffect, useRef, useState } from "react";

import { runTest } from "@/python/judge";
import { startPython } from "@/python/python";

/** What the last thing done with Python showed. */
export type Shown =
  | { kind: "run"; run: Execution }
  | { kind: "tests"; runs: TestRun[] }
  | { kind: "error"; message: string };

/** Runs programs in Python while the component is on screen, one at a time. */
export function usePython(limitMs: number) {
  const [busy, setBusy] = useState<string>();
  const [shown, setShown] = useState<Shown>();
  const python = useRef<Python>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const started = startPython();

    python.current = started;
    started.loaded().then(
      () => setLoaded(true),
      () => undefined,
    );

    return started.close;
  }, []);

  /** Does one thing with Python at a time, and shows why if it can't. */
  const withPython = async (
    label: string,
    work: (python: Python) => Promise<void>,
  ) => {
    if (busy || !python.current) return;
    setBusy(label);
    try {
      await work(python.current);
      setLoaded(true);
    } catch {
      setShown({
        kind: "error",
        message:
          "Python couldn’t be loaded. Check your connection and try again.",
      });
    }
    setBusy(undefined);
  };

  const run = (code: string, input: string) =>
    withPython("Running", async (python) => {
      setShown({
        kind: "run",
        run: await python.run({ code, input }, limitMs),
      });
    });

  /** `onDone` gets the runs once every test has run. */
  const runTests = (
    code: string,
    tests: CodingTest[],
    onDone?: (runs: TestRun[]) => void,
  ) =>
    withPython("Testing", async (python) => {
      const runs: TestRun[] = [];

      setShown({ kind: "tests", runs });
      for (const test of tests) {
        setBusy(`Test ${runs.length + 1} of ${tests.length}`);
        runs.push(
          await runTest(python, code, test, {
            limitMs,
            measureMemory: Boolean(onDone),
          }),
        );
        setShown({ kind: "tests", runs: [...runs] });
      }
      onDone?.(runs);
    });

  return { loaded, busy, shown, run, runTests };
}
