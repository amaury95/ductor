import type { ExerciseProps } from "@/content/types";
import type { Letters } from "@/gen/exercises/study/v1/letters_pb";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { latest, type NewLog } from "@/utils/progress";
import { useProgress } from "@/hooks/useProgress";
import SeeResults from "@/components/practice/SeeResults";

/** Learn an alphabet: one letter in detail, with every letter below to jump to. */
export default function LettersExercise({ content }: ExerciseProps<Letters>) {
  const { letters } = content;
  const { logs, add } = useProgress();
  const last = latest(logs, "letterViewed")?.letter;
  // The last letter opened, or the first one (also if the content no longer has it)
  const index = Math.max(
    letters.findIndex((letter) => letter.upper === last),
    0,
  );
  const letter = letters[index];

  const viewed = (letter: string): NewLog => ({
    data: { case: "letterViewed", value: { letter } },
  });
  const open = (i: number) => {
    if (i === index) return;
    // The first letter was shown on arrival, without being opened
    if (!last) add(viewed(letter.upper));
    add(viewed(letters[i].upper));
  };

  return (
    <>
      <Layout.Body className="flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 pt-2 pb-8 sm:px-8 md:pt-6">
          <article
            aria-live="polite"
            className="flex flex-col items-center gap-6 rounded-3xl bg-surface px-6 py-10 text-center shadow-[0_1px_2px_oklch(0.25_0.045_268/0.06),0_12px_32px_-12px_oklch(0.25_0.045_268/0.18)] dark:shadow-none"
          >
            <div className="font-word text-7xl leading-none font-medium tracking-tight sm:text-8xl">
              {letter.upper}
              <span className="text-muted">{letter.lower}</span>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-word text-xl">{letter.name}</p>
              <p className="max-w-sm text-muted">Sounds like {letter.sound}</p>
            </div>
            <div className="flex flex-col gap-0.5 border-t border-separator pt-5">
              <p className="font-word text-2xl">{letter.example?.word}</p>
              <p className="text-sm text-muted">
                {letter.example?.translation}
              </p>
            </div>
          </article>

          <ol
            aria-label="All letters"
            className="grid grid-cols-6 gap-2 sm:grid-cols-8"
          >
            {letters.map((item, i) => (
              <li key={item.upper}>
                <button
                  aria-label={`${item.upper}, ${item.name}`}
                  aria-pressed={i === index}
                  className={clsx(
                    "flex aspect-square w-full items-center justify-center rounded-xl font-word text-xl outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    i === index
                      ? "bg-accent text-accent-foreground"
                      : "bg-surface hover:bg-default",
                  )}
                  type="button"
                  onClick={() => open(i)}
                >
                  {item.upper}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </Layout.Body>

      <Layout.Footer>
        <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-2xl bg-background/80 p-2 backdrop-blur-md">
          <Button
            isIconOnly
            aria-label="Previous letter"
            isDisabled={index === 0}
            variant="secondary"
            onPress={() => open(index - 1)}
          >
            <ChevronLeft />
          </Button>
          <span className="flex-1 text-center text-sm text-muted tabular-nums">
            {index + 1} / {letters.length}
          </span>
          {index === letters.length - 1 ? (
            <SeeResults />
          ) : (
            <Button onPress={() => open(index + 1)}>
              Next
              <ChevronRight />
            </Button>
          )}
        </div>
      </Layout.Footer>
    </>
  );
}
