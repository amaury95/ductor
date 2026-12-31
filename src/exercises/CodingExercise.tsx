import type { ExerciseProps } from "@/content/types";
import type { Coding } from "@/gen/exercises/coding/v1/coding_pb";
import type { Execution, Python } from "@/python/python";
import type { TestRun } from "@/python/judge";

import { useEffect, useRef, useState } from "react";
import { Play } from "@gravity-ui/icons";
import {
  Button,
  Label,
  Spinner,
  TextArea,
  TextField,
  useMediaQuery,
} from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { savedCode } from "./coding";
import { useProgress } from "./useProgress";

import CodeEditor from "@/components/coding/CodeEditor";
import ProblemPanel, { Problem } from "@/components/coding/ProblemPanel";
import TestResults, { shorten } from "@/components/practice/TestResults";
import { TestVerdict } from "@/gen/exercises/coding/v1/logs_pb";
import { Result } from "@/gen/exercises/progress/v1/progress_pb";
import { DEFAULT_LIMIT_MS, runTest } from "@/python/judge";
import { startPython } from "@/python/python";

/** How long after the last key the code is saved. */
const SAVE_AFTER_MS = 500;

const passed = (runs: TestRun[]) =>
  runs.filter(({ result }) => result.verdict === TestVerdict.ACCEPTED).length;

/** Solve a problem in Python. Coding needs a keyboard, so a phone only shows the problem. */
export default function CodingExercise({ content }: ExerciseProps<Coding>) {
  const wide = useMediaQuery("(min-width: 48rem)");

  if (wide) return <Workspace content={content} />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-2 pb-10">
        <p className="rounded-xl bg-default px-4 py-3 text-sm">
          Open this exercise on a computer to write and run your code.
        </p>
        <Problem>{content.problem}</Problem>
      </div>
    </Layout.Body>
  );
}

type Shown =
  | { kind: "run"; run: Execution }
  | { kind: "tests"; runs: TestRun[] }
  | { kind: "error"; message: string };

/** The editor, with the problem in a side panel and what the code did below. */
function Workspace({ content }: ExerciseProps<Coding>) {
  const { problem, starter = "", tests, timeLimitMs } = content;
  const limitMs = timeLimitMs ?? DEFAULT_LIMIT_MS;
  const { attempts, add } = useProgress();
  const saved = savedCode(attempts);
  const [code, setCode] = useState(saved ?? starter);
  const [input, setInput] = useState(tests[0]?.input ?? "");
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

  const save = () => {
    if (code !== (saved ?? starter))
      add({ result: Result.DRAFT, data: { case: "draft", value: { code } } });
  };
  const latestSave = useRef(save);

  latestSave.current = save;

  useEffect(() => {
    const timer = setTimeout(() => latestSave.current(), SAVE_AFTER_MS);

    return () => clearTimeout(timer);
  }, [code]);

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

  const run = () =>
    withPython("Running", async (python) => {
      setShown({
        kind: "run",
        run: await python.run({ code, input }, limitMs),
      });
    });

  const runTests = (submit: boolean) =>
    withPython("Testing", async (python) => {
      const runs: TestRun[] = [];

      setShown({ kind: "tests", runs });
      for (const test of tests) {
        setBusy(`Test ${runs.length + 1} of ${tests.length}`);
        runs.push(
          await runTest(python, code, test, {
            limitMs,
            measureMemory: submit,
          }),
        );
        setShown({ kind: "tests", runs: [...runs] });
      }
      if (!submit) return;
      // Also what was typed while the tests ran
      latestSave.current();
      add(
        {
          result:
            passed(runs) === tests.length ? Result.SUBMITTED : Result.FAIL,
          data: {
            case: "submission",
            value: { code, tests: runs.map(({ result }) => result) },
          },
        },
        { data: { case: "finished", value: {} } },
      );
    });

  const disabled = Boolean(busy) || !code.trim();

  return (
    <Layout.Body className="flex-col">
      <div className="flex h-[calc(100dvh-4rem)] min-h-140 flex-col gap-3 px-4 pb-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted" role="status">
            {loaded ? "Python 3.14" : "Loading Python…"}
          </p>
          <ProblemPanel defaultOpen={saved === undefined} problem={problem} />
        </div>

        <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-separator">
          <CodeEditor value={code} onBlur={save} onChange={setCode} />
        </div>

        <div className="flex h-52 shrink-0 gap-3">
          <TextField
            className="flex w-1/3 flex-col"
            value={input}
            onChange={setInput}
          >
            <Label>Input</Label>
            <TextArea
              className="min-h-0 flex-1 resize-none font-mono text-sm"
              spellCheck={false}
            />
          </TextField>
          <section
            aria-label="Result"
            aria-live="polite"
            className="flex min-w-0 flex-1 flex-col gap-1"
          >
            <h2 className="flex items-center gap-2 text-sm font-medium">
              {shown?.kind === "tests" && !busy
                ? `${passed(shown.runs)} of ${tests.length} tests passed`
                : "Output"}
              {busy && (
                <span className="flex items-center gap-1.5 font-normal text-muted">
                  <Spinner size="sm" />
                  {loaded ? busy : "Loading Python…"}
                </span>
              )}
            </h2>
            <Layout.Scrollable className="flex-1 rounded-xl border border-separator bg-surface px-3 py-2">
              <Outcome limitMs={limitMs} shown={shown} />
            </Layout.Scrollable>
          </section>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button isDisabled={disabled} variant="secondary" onPress={run}>
            <Play />
            Run
          </Button>
          <Button
            isDisabled={disabled}
            variant="secondary"
            onPress={() => runTests(false)}
          >
            Run tests
          </Button>
          <Button isDisabled={disabled} onPress={() => runTests(true)}>
            Submit
          </Button>
        </div>
      </div>
    </Layout.Body>
  );
}

function Outcome({ shown, limitMs }: { shown?: Shown; limitMs: number }) {
  if (!shown)
    return (
      <p className="text-sm text-muted">
        Run uses the input on the left. Submit runs every test and saves the
        result for your tutor.
      </p>
    );
  if (shown.kind === "error")
    return <p className="text-sm text-danger">{shown.message}</p>;
  if (shown.kind === "tests")
    return (
      <TestResults
        results={shown.runs.map(({ result }) => result)}
        runs={shown.runs}
      />
    );
  const { output, error, timedOut, timeMs } = shown.run;

  return (
    <div className="flex flex-col gap-2 text-sm">
      {output && <pre className="font-mono">{shorten(output)}</pre>}
      {error && <pre className="font-mono text-danger">{shorten(error)}</pre>}
      <p className="text-xs text-muted">
        {timedOut
          ? `Stopped after ${limitMs / 1000} seconds. Is there a loop that never ends?`
          : `${output || error ? "" : "Nothing was printed. "}Finished in ${timeMs} ms`}
      </p>
    </div>
  );
}
