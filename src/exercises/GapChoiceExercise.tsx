import type { ExerciseProps } from "@/content/types";
import type { GapChoice } from "@/gen/exercises/choice/v1/gap_choice_pb";

import clsx from "clsx";

import GapExercise from "@/components/practice/GapExercise";
import OptionButton from "@/components/practice/OptionButton";
import { GapChoiceProgressSchema } from "@/gen/exercises/choice/v1/gap_choice_progress_pb";
import { useGapAnswers } from "@/hooks/useGapAnswers";
import { useNumberKeys } from "@/hooks/useNumberKeys";
import { useSeed } from "@/providers/SeedProvider";
import { sortBySeed } from "@/utils/sortBySeed";

/** Complete a text in which every gap has its own options. */
export default function GapChoiceExercise({
  content,
}: ExerciseProps<GapChoice>) {
  const { gaps, language } = content;
  const practice = useGapAnswers(GapChoiceProgressSchema, gaps);
  const { activeId, answers, revealed } = practice;
  const seed = useSeed();
  const options = sortBySeed(
    gaps.find((gap) => gap.id === activeId)?.options ?? [],
    seed,
    (option) => `${activeId}_${option}`,
  );
  const choose = (option: string) =>
    activeId && practice.fill(activeId, option);

  useNumberKeys(options, !revealed, choose);

  return (
    <GapExercise content={content} practice={practice}>
      <div
        aria-label="Options"
        className={clsx(
          "grid gap-2",
          options.every((option) => option.length <= 20) &&
            (options.length % 3 ? "sm:grid-cols-2" : "sm:grid-cols-3"),
        )}
        role="group"
      >
        {options.map((option, i) => (
          <OptionButton
            key={option}
            isSelected={option === answers[activeId]}
            language={language}
            number={i + 1}
            onPress={() => choose(option)}
          >
            {option}
          </OptionButton>
        ))}
      </div>
    </GapExercise>
  );
}
