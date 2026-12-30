import type { RefObject } from "react";
import type { PracticeCounts } from "@/exercises/practice";
import type { PracticeLabels } from "./labels";

import { ArrowRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";

import { sanitizeCounts } from "@/exercises/practice";

/** Bottom of the feedback: when the item comes back, its history, and Continue. */
export default function AttemptFooter({
  comesBackIn,
  isLast,
  counts,
  labels,
  continueRef,
  onContinue,
}: {
  /** Prompts before this item returns, or -1 once it's cleared. */
  comesBackIn: number;
  isLast: boolean;
  counts: Partial<PracticeCounts> | undefined;
  labels: PracticeLabels;
  continueRef: RefObject<HTMLButtonElement | null>;
  onContinue: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 border-t border-separator pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm">
        <p>{labels.comesBack(comesBackIn, isLast)}</p>
        <p className="mt-0.5 text-xs text-muted tabular-nums">
          {labels.history(sanitizeCounts(counts))}
        </p>
      </div>
      <Button ref={continueRef} className="sm:min-w-36" onPress={onContinue}>
        {isLast ? labels.seeResults : labels.continue}
        <ArrowRight />
      </Button>
    </div>
  );
}
