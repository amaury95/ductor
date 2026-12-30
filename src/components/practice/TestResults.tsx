import type { TestResult } from "@/gen/exercises/coding/v1/logs_pb";
import type { TestRun } from "@/python/judge";

import clsx from "clsx";
import { CircleCheckFill, CircleXmarkFill } from "@gravity-ui/icons";

import { TestVerdict } from "@/gen/exercises/coding/v1/logs_pb";

/** Enough to compare by eye; a huge output would slow the page down. */
const MAX_SHOWN = 2000;

export const shorten = (text: string) =>
  text.length > MAX_SHOWN ? `${text.slice(0, MAX_SHOWN)}\n…` : text;

const formatMemory = (kb: number) =>
  kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1)} MB`;

function Block({ label, text }: { label: string; text: string }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="text-xs text-muted">{label}</p>
      <pre className="mt-1 max-h-40 overflow-auto rounded-lg break-words whitespace-pre-wrap bg-surface-secondary px-3 py-2 font-mono text-xs">
        {shorten(text) || " "}
      </pre>
    </div>
  );
}

const verdicts: Record<TestVerdict, string> = {
  [TestVerdict.UNSPECIFIED]: "Unknown",
  [TestVerdict.ACCEPTED]: "Accepted",
  [TestVerdict.WRONG_ANSWER]: "Wrong answer",
  [TestVerdict.RUNTIME_ERROR]: "Runtime error",
  [TestVerdict.TIME_LIMIT]: "Time limit exceeded",
};

/** Each test with its verdict, time and memory. A failed one shows what was expected, or what is stored. */
export default function TestResults({
  results,
  runs = [],
}: {
  results: TestResult[];
  /** What the program did, right after it ran. */
  runs?: TestRun[];
}) {
  return (
    <ul className="divide-y divide-separator">
      {results.map(({ id, verdict, timeMs, memoryKb, detail }) => {
        const run = runs.find(({ test }) => test.id === id);
        const accepted = verdict === TestVerdict.ACCEPTED;
        const Icon = accepted ? CircleCheckFill : CircleXmarkFill;

        return (
          <li key={id} className="flex flex-col gap-2 py-2">
            <p className="flex items-center gap-2 text-sm">
              <Icon
                aria-hidden
                className={clsx(
                  "size-4 shrink-0",
                  accepted ? "text-success" : "text-danger",
                )}
              />
              <span className="font-semibold">{id}</span>
              <span className={accepted ? "text-success" : "text-danger"}>
                {verdicts[verdict]}
              </span>
              <span className="ml-auto text-xs text-muted tabular-nums">
                {timeMs} ms
                {memoryKb !== undefined && ` · ${formatMemory(memoryKb)}`}
              </span>
            </p>
            {!accepted && run && (
              <div className="flex gap-3">
                <Block label="Input" text={run.test.input} />
                <Block label="Expected" text={run.test.output} />
                <Block
                  label={run.error ? "Error" : "Your output"}
                  text={run.error || run.output}
                />
              </div>
            )}
            {!run && detail && (
              <p className="font-mono text-xs break-words text-muted">
                {detail}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
