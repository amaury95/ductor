import { ArrowRotateLeft } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import CopyLog from "@/components/practice/CopyLog";
import { en as labels } from "@/components/practice/labels";
import NextButton from "@/components/practice/NextButton";
import { practiceCard } from "@/components/practice/practiceCard";
import TestResults from "@/components/practice/TestResults";
import { answerOf, countResults, itemOf, latest } from "@/exercises/progress";
import { useProgress } from "@/exercises/useProgress";
import { TestVerdict } from "@/gen/exercises/coding/v1/logs_pb";
import { Result } from "@/gen/exercises/progress/v1/progress_pb";

/** The most items listed under "Worth another look". */
const MAX_MISSED = 5;

/**
 * The page after an exercise of any type, shown in its place: what the last attempt's logs say about
 * it, and the only place to copy the log, try again or go on.
 */
export default function Summary() {
  const { logs, retry } = useProgress();
  const { correct, mistakes, passes } = countResults(logs);
  const answers = correct + mistakes + passes;
  const tiles = {
    Correct: correct,
    Mistakes: mistakes,
    Passes: passes,
    Accuracy: `${Math.round((correct / answers) * 100)}%`,
  };
  const tests = latest(logs, "submission")?.tests;
  const passed = tests?.filter(
    ({ verdict }) => verdict === TestVerdict.ACCEPTED,
  );
  const missed = [...new Set(logs.map(itemOf))]
    .filter((id) => id !== undefined)
    .map((id) => {
      const counts = countResults(logs, id);
      const wrong = logs.filter(
        (log) => itemOf(log) === id && log.result === Result.FAIL,
      );

      return {
        id,
        misses: counts.mistakes + counts.passes,
        /** The last wrong answer. */
        wrote: wrong.map(answerOf).at(-1),
      };
    })
    .filter(({ misses }) => misses > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, MAX_MISSED);

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8 px-4 py-10 sm:px-8 md:py-14">
        <div className="text-center">
          <h2 className="font-word text-3xl font-semibold tracking-tight sm:text-4xl">
            Summary
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted">
            Your work is saved on this device. Copy the log and send it to your
            tutor.
          </p>
        </div>

        {answers > 0 && (
          <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(tiles).map(([name, value]) => (
              <div
                key={name}
                className="rounded-2xl bg-surface-secondary px-4 py-3"
              >
                <dt className="text-xs text-muted">{name}</dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {tests && passed && (
          <section className={practiceCard({ class: "w-full py-5 sm:py-5" })}>
            <h3 className="mb-2 text-sm font-semibold">
              {passed.length} of {tests.length} tests passed
            </h3>
            <TestResults results={tests} />
          </section>
        )}

        {missed.length > 0 && (
          <section className={practiceCard({ class: "w-full py-5 sm:py-5" })}>
            <h3 className="text-sm font-semibold">Worth another look</h3>
            <ul className="mt-2 divide-y divide-separator">
              {missed.map(({ id, misses, wrote }) => (
                <li
                  key={id}
                  className="flex items-baseline justify-between gap-4 py-2.5"
                >
                  <span className="min-w-0">
                    {/* The stored log has IDs only, which are made from the item's text */}
                    <span className="font-word text-lg">
                      {id.replace(/-/g, " ")}
                    </span>
                    {wrote && (
                      <span className="block text-sm text-muted">
                        You wrote: {wrote}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {labels.misses(misses)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="secondary" onPress={retry}>
            <ArrowRotateLeft />
            Try again
          </Button>
          <CopyLog />
          <NextButton />
        </div>
      </div>
    </Layout.Body>
  );
}
