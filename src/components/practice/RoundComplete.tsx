import type { ReactNode } from "react";
import type { PracticeCounts } from "@/exercises/practice";
import type { ExerciseLog } from "./CopyLog";
import type { PracticeLabels } from "./labels";

import { ArrowRotateLeft, CircleCheckFill } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout, useLayout } from "@amauryuh/ui";
import { useNavigate } from "react-router-dom";

import CopyLog from "./CopyLog";
import { practiceCard } from "./practiceCard";

export type ReviewEntry = {
  id: string;
  /** The answer to look at again, in the language being learned. */
  answer: ReactNode;
  /** What was asked, in the interface language. */
  prompt?: ReactNode;
  misses: number;
};

/** End of a round: the learner's record, the most-missed items, and what to do next. */
export default function RoundComplete({
  title,
  description,
  record,
  review,
  log,
  labels,
  language,
  onRestart,
}: {
  title: ReactNode;
  description: ReactNode;
  /** Lifetime counts across all practice of this exercise. */
  record: PracticeCounts;
  review: ReviewEntry[];
  log: ExerciseLog;
  labels: PracticeLabels;
  /** BCP 47 code of the review answers. */
  language: string;
  onRestart: () => void;
}) {
  const navigate = useNavigate();
  const { setSidebarOpen } = useLayout();
  const attempts = record.correct + record.mistakes + record.passes;
  const tiles = [
    { label: labels.record.correct, value: record.correct },
    { label: labels.record.mistakes, value: record.mistakes },
    { label: labels.record.passes, value: record.passes },
    {
      label: labels.record.accuracy,
      value: `${attempts ? Math.round((record.correct / attempts) * 100) : 0}%`,
    },
  ];

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8 px-4 py-10 text-center sm:px-8 md:py-14">
        <div className="flex flex-col items-center">
          <CircleCheckFill aria-hidden className="size-10 text-accent" />
          <p className="mt-4 text-sm font-semibold tracking-widest text-accent uppercase">
            {labels.roundComplete}
          </p>
          <h2 className="mt-2 font-word text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted">{description}</p>
        </div>

        <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-surface-secondary px-4 py-3 text-left"
            >
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-0.5 text-2xl font-semibold tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {review.length > 0 && (
          <section
            aria-labelledby="practice-review"
            className={practiceCard({ class: "w-full py-5 text-left sm:py-5" })}
          >
            <h3 className="text-sm font-semibold" id="practice-review">
              {labels.review}
            </h3>
            <ul className="mt-2 divide-y divide-separator">
              {review.map(({ id, answer, prompt, misses }) => (
                <li
                  key={id}
                  className="flex items-baseline justify-between gap-4 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="font-word text-lg" lang={language}>
                      {answer}
                    </span>
                    {prompt && (
                      <span className="block text-sm text-muted sm:ml-2 sm:inline">
                        {prompt}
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
          <Button onPress={onRestart}>
            <ArrowRotateLeft />
            {labels.practiseAgain}
          </Button>
          <CopyLog {...log} labels={labels} record={record} />
          {/* The home page shows a task too, so on mobile this opens the course list */}
          <Button
            variant="secondary"
            onPress={() => {
              navigate("/");
              setSidebarOpen(true);
            }}
          >
            {labels.browse}
          </Button>
        </div>
      </div>
    </Layout.Body>
  );
}
