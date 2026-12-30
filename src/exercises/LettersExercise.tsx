import type { ExerciseProps } from "@/content/types";
import type { Letters } from "@/gen/exercises/study/v1/letters_pb";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { appendLog, logEntry } from "./log";
import { useProgress } from "./useProgress";

import { LettersProgressSchema } from "@/gen/exercises/study/v1/letters_progress_pb";
import { LogOutcome } from "@/gen/exercises/progress/v1/progress_pb";
import LoadingBody from "@/components/LoadingBody";
import CopyLog from "@/components/practice/CopyLog";
import NextButton from "@/components/practice/NextButton";

/** Learn an alphabet: one letter in detail, with every letter below to jump to. */
export default function LettersExercise({ content }: ExerciseProps<Letters>) {
  const { letters } = content;
  const progress = useProgress(LettersProgressSchema);
  // The last letter opened, or the first one (also if the content no longer has it)
  const index = Math.max(
    letters.findIndex((letter) => letter.upper === progress.value.lastLetter),
    0,
  );
  const letter = letters[index];

  const open = (i: number) => {
    if (i === index) return;
    progress.update((current) => {
      current.lastLetter = letters[i].upper;
      // The first letter was shown on arrival, without being opened
      current.log = appendLog(
        current.log,
        ...(current.log.length
          ? []
          : [logEntry(LogOutcome.VIEWED, letter.upper)]),
        logEntry(LogOutcome.VIEWED, letters[i].upper),
      );
    });
  };

  // Wait for the saved letter so the first one doesn't flash before it
  if (progress.status === "loading") return <LoadingBody />;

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

          {index === letters.length - 1 && (
            <div className="flex flex-wrap justify-center gap-3">
              <CopyLog
                describe={(id) => {
                  const logged = letters.find((item) => item.upper === id);

                  return (
                    logged && {
                      prompt: `${logged.upper}${logged.lower} (${logged.name})`,
                    }
                  );
                }}
                entries={progress.value.log}
              />
              <NextButton />
            </div>
          )}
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
          <Button
            isDisabled={index === letters.length - 1}
            onPress={() => open(index + 1)}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </Layout.Footer>
    </>
  );
}
