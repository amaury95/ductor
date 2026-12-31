import type { Gap } from "@/utils/gaps";

import { useState } from "react";

import { gapAnswers, nextEmptyGap } from "@/utils/gaps";
import { countResults, type NewLog } from "@/utils/progress";
import { useProgress } from "@/hooks/useProgress";
import { Result } from "@/gen/exercises/progress/v1/progress_pb";

const chosen = (
  itemId: string,
  option = "",
  result: Result = Result.DRAFT,
): NewLog => ({
  result,
  data: { case: "chosen", value: { itemId, option } },
});

/** The learner's answers in an exercise with gaps, which are graded together at the reveal. */
export function useGapAnswers(gaps: Gap[]) {
  const { logs, add } = useProgress();
  const { answers, revealed } = gapAnswers(logs);
  const [selectedId, select] = useState<string>();

  return {
    answers,
    revealed,
    totals: countResults(logs),
    /** The gap being filled, or read about after the reveal. */
    activeId:
      selectedId ??
      (revealed
        ? gaps.find((gap) => answers[gap.id] !== gap.answer)?.id
        : nextEmptyGap(gaps, answers)) ??
      gaps[0]?.id,
    select,
    /** Fills a gap and goes to the next empty one. */
    fill: (id: string, answer: string) => {
      add(chosen(id, answer));
      select(nextEmptyGap(gaps, { ...answers, [id]: answer }, id) ?? id);
    },
    empty: (id: string) => {
      add(chosen(id));
      select(id);
    },
    reveal: () => {
      add(
        ...gaps.map(({ id, answer }) =>
          chosen(
            id,
            answers[id],
            !answers[id]
              ? Result.MISSED
              : answers[id] === answer
                ? Result.SUCCESS
                : Result.FAIL,
          ),
        ),
      );
      select(undefined);
    },
  };
}
