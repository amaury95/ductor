import type { ExerciseProps } from "@/content/types";
import type { Coding } from "@/gen/exercises/coding/v1/coding_pb";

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

import { savedCode } from "@/utils/coding";
import { useProgress } from "@/hooks/useProgress";
import { usePython } from "@/hooks/usePython";
import CodeEditor from "@/components/coding/CodeEditor";
import ProblemPanel, { Problem } from "@/components/coding/ProblemPanel";
import RunOutcome from "@/components/coding/RunOutcome";
import { Result } from "@/gen/exercises/progress/v1/progress_pb";
import { DEFAULT_LIMIT_MS, passed } from "@/python/judge";

/** How long after the last key the code is saved. */
const SAVE_AFTER_MS = 500;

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

/** The editor, with the problem in a side panel and what the code did below. */
function Workspace({ content }: ExerciseProps<Coding>) {
  const { problem, starter = "", tests, timeLimitMs } = content;
  const limitMs = timeLimitMs ?? DEFAULT_LIMIT_MS;
  const { attempts, add } = useProgress();
  const saved = savedCode(attempts);
  const [code, setCode] = useState(saved ?? starter);
  const [input, setInput] = useState(tests[0]?.input ?? "");
  const { loaded, busy, shown, run, runTests } = usePython(limitMs);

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

  const submit = () =>
    runTests(code, tests, (runs) => {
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
              <RunOutcome limitMs={limitMs} shown={shown} />
            </Layout.Scrollable>
          </section>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            isDisabled={disabled}
            variant="secondary"
            onPress={() => run(code, input)}
          >
            <Play />
            Run
          </Button>
          <Button
            isDisabled={disabled}
            variant="secondary"
            onPress={() => runTests(code, tests)}
          >
            Run tests
          </Button>
          <Button isDisabled={disabled} onPress={submit}>
            Submit
          </Button>
        </div>
      </div>
    </Layout.Body>
  );
}
