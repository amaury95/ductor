import type { ExerciseProps } from "@/content/types";
import type { GapBank } from "@/gen/exercises/choice/v1/gap_bank_pb";

import { Button } from "@heroui/react";

import GapExercise from "@/components/practice/GapExercise";
import { GapBankProgressSchema } from "@/gen/exercises/choice/v1/gap_bank_progress_pb";
import { useGapAnswers } from "@/hooks/useGapAnswers";
import { useSeed } from "@/providers/SeedProvider";
import { sortBySeed } from "@/utils/sortBySeed";

/** Complete a text from one bank of options that all gaps share. A used one goes back when it's tapped again. */
export default function GapBankExercise({ content }: ExerciseProps<GapBank>) {
  const { gaps, language } = content;
  const practice = useGapAnswers(GapBankProgressSchema, gaps);
  const { activeId, answers } = practice;
  const options = sortBySeed(content.options, useSeed(), (option) => option);

  return (
    <GapExercise content={content} practice={practice}>
      <div aria-label="Options" className="flex flex-wrap gap-2" role="group">
        {options.map((option) => {
          const usedIn = gaps.find((gap) => answers[gap.id] === option)?.id;

          return (
            <Button
              key={option}
              aria-pressed={Boolean(usedIn)}
              className="min-h-11 rounded-xl font-word text-foreground aria-pressed:line-through aria-pressed:opacity-50"
              lang={language}
              variant="secondary"
              onPress={() =>
                usedIn
                  ? practice.empty(usedIn)
                  : activeId && practice.fill(activeId, option)
              }
            >
              {option}
            </Button>
          );
        })}
      </div>
    </GapExercise>
  );
}
