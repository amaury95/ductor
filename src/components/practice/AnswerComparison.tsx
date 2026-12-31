import type { PracticeLabels } from "@/components/practice/labels";

import clsx from "clsx";

import { diffWords } from "@/utils/practice";

/**
 * A wrong typed answer next to the expected one, word by word: wrong words struck
 * through in the learner's answer, missed words highlighted in the solution.
 */
export default function AnswerComparison({
  submitted,
  expected,
  language,
  labels,
  children,
}: {
  submitted: string;
  expected: string;
  /** BCP 47 code of the answers' language. */
  language: string;
  labels: PracticeLabels;
  /** Extra guidance below the comparison, such as a near-miss hint. */
  children?: React.ReactNode;
}) {
  const diff = diffWords(submitted, expected);
  // A single word gains nothing from a second line that repeats the answer above
  const showSolution = diff.expected.length > 1;

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-danger-soft-foreground">
      <div>
        <p className="text-xs font-semibold tracking-wide uppercase">
          {labels.yourAnswer}
        </p>
        <p className="mt-1 font-word text-lg" lang={language}>
          {diff.submitted.map(({ word, same }, i) => (
            <span
              key={i}
              className={clsx(
                !same && "line-through decoration-2 decoration-danger",
              )}
            >
              {i > 0 && " "}
              {word}
            </span>
          ))}
        </p>
      </div>
      {showSolution && (
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            {labels.solution}
          </p>
          <p className="mt-1 font-word text-lg text-foreground" lang={language}>
            {diff.expected.map(({ word, same }, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span
                  className={clsx(
                    !same &&
                      "rounded bg-success-soft px-0.5 text-success-soft-foreground",
                  )}
                >
                  {word}
                </span>
              </span>
            ))}
          </p>
        </div>
      )}
      {children && <div className="text-sm">{children}</div>}
    </div>
  );
}
