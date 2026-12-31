import type { Shown } from "@/hooks/usePython";

import TestResults from "@/components/practice/TestResults";
import { shorten } from "@/utils/format";

/** What the code did: the output of a run, the tests, or why Python didn't start. */
export default function RunOutcome({
  shown,
  limitMs,
}: {
  shown?: Shown;
  limitMs: number;
}) {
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
