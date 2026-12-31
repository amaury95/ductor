import type { ExerciseProps } from "@/content/types";
import type {
  MultipleChoice,
  MultipleChoiceItem,
  MultipleChoiceOption,
} from "@/gen/exercises/choice/v1/multiple_choice_pb";
import type { PracticeOutcome } from "@/utils/practice";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Check, Xmark } from "@gravity-ui/icons";
import { Button, Kbd } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { itemsLeft, resultOf } from "@/utils/practice";
import { countResults } from "@/utils/progress";
import { useProgress } from "@/hooks/useProgress";
import AttemptFooter from "@/components/practice/AttemptFooter";
import { en as labels } from "@/components/practice/labels";
import OptionButton from "@/components/practice/OptionButton";
import OutcomeHeading from "@/components/practice/OutcomeHeading";
import { practiceCard } from "@/components/practice/practiceCard";
import PracticeProgress from "@/components/practice/PracticeProgress";
import { Finished } from "@/components/practice/SeeResults";
import { useNumberKeys } from "@/hooks/useNumberKeys";
import { useSeed } from "@/providers/SeedProvider";
import { sortBySeed } from "@/utils/sortBySeed";

type Reveal = {
  item: MultipleChoiceItem;
  outcome: PracticeOutcome;
  /** Nothing after a pass. */
  chosen?: MultipleChoiceOption;
};

/** Answer one question at a time, with the answer right after each choice. Missed ones come back. */
export default function MultipleChoiceExercise({
  content,
}: ExerciseProps<MultipleChoice>) {
  const { instructions, items, language } = content;
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const { attempts, logs, add } = useProgress();
  const left = useMemo(() => itemsLeft(ids, logs), [ids, logs]);
  const continueRef = useRef<HTMLButtonElement>(null);
  const [reveal, setReveal] = useState<Reveal>();
  const seed = useSeed();

  const current = items.find((item) => item.id === left[0]);
  // The item on the card: the one just graded while its feedback shows
  const item = reveal?.item ?? current;
  const options = sortBySeed(item?.options ?? [], seed, ({ text }) => text);
  const answer = (chosen?: MultipleChoiceOption) => {
    if (!current || reveal) return;
    const outcome: PracticeOutcome = !chosen
      ? "pass"
      : chosen.correct
        ? "correct"
        : "mistake";

    add({
      result: resultOf[outcome],
      data: {
        case: "chosen",
        value: { itemId: current.id, option: chosen?.text },
      },
    });
    setReveal({ item: current, outcome, chosen });
  };

  useNumberKeys(options, !reveal, answer);

  useEffect(() => {
    if (reveal) continueRef.current?.focus();
  }, [reveal]);

  if (!item) return <Finished />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={items.length - left.length}
          labels={labels}
          total={items.length}
          totals={countResults(logs)}
        />
        {instructions && (
          <p className="px-1 text-sm text-muted">{instructions}</p>
        )}
        <article className={practiceCard({ outcome: reveal?.outcome })}>
          {item.context && (
            <p
              className="mb-4 font-word text-xl leading-relaxed whitespace-pre-line"
              lang={language}
            >
              {item.context}
            </p>
          )}
          <h2 className="font-semibold text-accent">{item.prompt}</h2>

          <div aria-label="Options" className="mt-5 grid gap-2" role="group">
            {options.map((option, i) =>
              reveal ? (
                <RevealedOption
                  key={option.text}
                  chosen={option === reveal.chosen}
                  language={language}
                  option={option}
                />
              ) : (
                <OptionButton
                  key={option.text}
                  language={language}
                  number={i + 1}
                  onPress={() => answer(option)}
                >
                  {option.text}
                </OptionButton>
              ),
            )}
          </div>

          <div className="mt-6 border-t border-separator pt-5">
            {reveal ? (
              <div
                aria-atomic="true"
                aria-live="polite"
                className="flex flex-col gap-4"
              >
                <OutcomeHeading labels={labels} outcome={reveal.outcome} />
                {item.note && (
                  <p
                    className="border-l-3 border-accent pl-4 text-sm whitespace-pre-line"
                    lang={language}
                  >
                    {item.note}
                  </p>
                )}
                <AttemptFooter
                  comesBackIn={left.indexOf(item.id)}
                  continueRef={continueRef}
                  counts={countResults(
                    attempts.flatMap((attempt) => attempt.logs),
                    item.id,
                  )}
                  isLast={left.length === 0}
                  labels={labels}
                  onContinue={() => setReveal(undefined)}
                />
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  <span className="hidden sm:inline">
                    Choose with <Kbd>1</Kbd>–<Kbd>{options.length}</Kbd>.{" "}
                  </span>
                  Missed items come back.
                </p>
                <Button variant="secondary" onPress={() => answer()}>
                  {labels.pass}
                </Button>
              </div>
            )}
          </div>
        </article>
      </div>
    </Layout.Body>
  );
}

/** An option after the attempt: the answer in green, a wrong choice in red, each with its note. */
function RevealedOption({
  option,
  chosen,
  language,
}: {
  option: MultipleChoiceOption;
  chosen: boolean;
  language: string;
}) {
  const { correct } = option;

  return (
    <div
      className={clsx(
        "flex min-h-11 items-start gap-2 rounded-xl px-4 py-2.5",
        correct
          ? "bg-success-soft text-success-soft-foreground"
          : chosen
            ? "bg-danger-soft text-danger-soft-foreground"
            : "bg-default text-muted",
      )}
    >
      {correct ? (
        <Check aria-label="Correct answer" className="mt-1 size-4 shrink-0" />
      ) : (
        chosen && (
          <Xmark aria-label="Your choice" className="mt-1 size-4 shrink-0" />
        )
      )}
      <div lang={language}>
        <p className="font-word">{option.text}</p>
        {option.note && (
          <p className="mt-1 text-sm whitespace-pre-line text-foreground">
            {option.note}
          </p>
        )}
      </div>
    </div>
  );
}
