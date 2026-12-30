import type { Message } from "@bufbuild/protobuf";
import type { GenMessage } from "@bufbuild/protobuf/codegenv2";
import type { Gap } from "@/exercises/gaps";
import type { GapChoiceProgress } from "@/gen/exercises/choice/v1/gap_choice_progress_pb";

import { create } from "@bufbuild/protobuf";
import { useState } from "react";

import { nextEmptyGap } from "@/exercises/gaps";
import { appendLog, logEntry } from "@/exercises/log";
import { incrementCounts } from "@/exercises/practice";
import { useProgress } from "@/exercises/useProgress";
import {
  LogOutcome,
  PracticeCountsSchema,
} from "@/gen/exercises/progress/v1/progress_pb";

type SavedAnswers = Message &
  Pick<GapChoiceProgress, "answers" | "revealed" | "items" | "log">;

/** The learner's answers in an exercise with gaps, which are graded together at the reveal. */
export function useGapAnswers<P extends SavedAnswers>(
  schema: GenMessage<P>,
  gaps: Gap[],
) {
  const { status, value, update } = useProgress(schema);
  const { answers, items: countsById, log, revealed } = value;
  const [selectedId, select] = useState<string>();

  return {
    status,
    answers,
    revealed,
    countsById,
    log,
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
      update((current) => {
        if (!current.revealed) current.answers[id] = answer;
      });
      select(nextEmptyGap(gaps, { ...answers, [id]: answer }, id) ?? id);
    },
    empty: (id: string) => {
      update((current) => {
        if (!current.revealed) delete current.answers[id];
      });
      select(id);
    },
    reveal: () => {
      update((current) => {
        if (current.revealed) return;
        const graded = gaps.map(({ id, answer }) => {
          const correct = current.answers[id] === answer;

          current.items[id] = create(
            PracticeCountsSchema,
            incrementCounts(current.items[id], correct ? "correct" : "mistake"),
          );

          return logEntry(
            correct ? LogOutcome.CORRECT : LogOutcome.MISTAKE,
            id,
            current.answers[id],
          );
        });

        // Each reveal is a round of its own in the log
        current.log = appendLog(
          current.log,
          ...(current.log.length ? [logEntry(LogOutcome.RESTART)] : []),
          ...graded,
        );
        current.revealed = true;
      });
      select(undefined);
    },
    restart: () => {
      update((current) => {
        current.answers = {};
        current.revealed = false;
      });
      select(undefined);
    },
  };
}
