import type { PracticeCounts } from "@/exercises/practice";
import type { PracticeLabels } from "./labels";

import clsx from "clsx";
import { Check, Eye, Xmark } from "@gravity-ui/icons";

const tallies = [
  { field: "correct", Icon: Check, className: "text-success" },
  { field: "mistakes", Icon: Xmark, className: "text-danger" },
  { field: "passes", Icon: Eye, className: "text-accent" },
] as const;

/** Slim bar of items cleared this round, with the practice totals beside it. */
export default function PracticeProgress({
  done,
  total,
  totals,
  labels,
}: {
  done: number;
  total: number;
  totals: PracticeCounts;
  labels: PracticeLabels;
}) {
  return (
    <section
      aria-label={labels.progress}
      className="flex items-center gap-3 px-1 text-sm"
    >
      <div
        aria-label={labels.done(done, total)}
        aria-valuemax={total}
        aria-valuemin={0}
        aria-valuenow={done}
        className="h-2 flex-1 overflow-hidden rounded-full bg-default"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] motion-reduce:transition-none"
          style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
      </div>
      <span className="font-semibold tabular-nums">
        {done}/{total}
      </span>
      <ul aria-label={labels.totals} className="flex gap-2.5 text-muted">
        {tallies.map(({ field, Icon, className }) => (
          <li
            key={field}
            className="flex items-center gap-1 tabular-nums"
            title={`${totals[field]} ${labels.tally[field]}`}
          >
            <Icon aria-hidden className={clsx("size-3.5", className)} />
            {totals[field]}
            <span className="sr-only">{labels.tally[field]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
