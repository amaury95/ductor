import type { PracticeOutcome } from "@/utils/practice";
import type { PracticeLabels } from "@/components/practice/labels";

import clsx from "clsx";
import { CircleCheckFill, CircleXmarkFill, Eye } from "@gravity-ui/icons";

const style = {
  correct: { Icon: CircleCheckFill, className: "text-success" },
  mistake: { Icon: CircleXmarkFill, className: "text-danger" },
  pass: { Icon: Eye, className: "text-accent" },
} satisfies Record<PracticeOutcome, unknown>;

/** "Correct", "Not quite" or "Here it is", with its icon and colour. */
export default function OutcomeHeading({
  outcome,
  labels,
}: {
  outcome: PracticeOutcome;
  labels: PracticeLabels;
}) {
  const { Icon, className } = style[outcome];

  return (
    <p
      className={clsx(
        "flex items-center gap-1.5 text-sm font-semibold",
        className,
      )}
    >
      <Icon aria-hidden className="size-4" />
      {labels.outcome[outcome]}
    </p>
  );
}
