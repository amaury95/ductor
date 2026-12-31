import type { FormEvent, KeyboardEvent } from "react";
import type { ExerciseProps } from "@/content/types";
import type { Typing } from "@/gen/exercises/typing/v1/typing_pb";
import type { PracticeOutcome } from "@/utils/practice";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Kbd, Label, TextArea, TextField } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { itemsLeft, matchAnswer, resultOf } from "@/utils/practice";
import { countResults } from "@/utils/progress";
import { useProgress } from "@/hooks/useProgress";
import AttemptFooter from "@/components/practice/AttemptFooter";
import FlipCard from "@/components/practice/FlipCard";
import { en as labels } from "@/components/practice/labels";
import LetterKeys from "@/components/practice/LetterKeys";
import PracticeProgress from "@/components/practice/PracticeProgress";
import { Finished } from "@/components/practice/SeeResults";
import TypingFeedback, {
  type TypedReveal,
} from "@/components/practice/TypingFeedback";

/** Letters offered as buttons, by the answers' language. */
const specialLetters: Record<string, string[] | undefined> = {
  de: ["ä", "ö", "ü", "ß"],
  da: ["æ", "ø", "å"],
};

/** Type the answer to each prompt; an item comes back until it's typed correctly twice. */
export default function TypingExercise({ content }: ExerciseProps<Typing>) {
  const { instructions, items, language } = content;
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const { attempts, logs, add } = useProgress();
  const left = useMemo(
    () => itemsLeft(ids, logs, { spaced: true }),
    [ids, logs],
  );
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const [answer, setAnswer] = useState("");
  const [reveal, setReveal] = useState<TypedReveal>();

  const current = items.find((item) => item.id === left[0]);
  const letters = specialLetters[language];

  useEffect(() => {
    if (reveal) continueRef.current?.focus();
    else fieldRef.current?.focus();
  }, [reveal, current]);

  const grade = (mode: "typed" | "pass") => {
    if (!current || reveal) return;
    const submitted = answer.trim();
    const matched =
      mode === "typed" ? matchAnswer(answer, current.answers) : undefined;
    const outcome: PracticeOutcome =
      mode === "pass" ? "pass" : matched ? "correct" : "mistake";

    add({
      result: resultOf[outcome],
      data: {
        case: "typed",
        value: {
          itemId: current.id,
          text: mode === "typed" ? submitted : "",
        },
      },
    });
    setReveal({
      item: current,
      outcome,
      submitted,
      shown: matched ?? current.answers[0],
    });
  };

  const submit = (event: FormEvent | KeyboardEvent) => {
    event.preventDefault();
    if (answer.trim()) grade("typed");
  };

  const next = () => {
    setAnswer("");
    setReveal(undefined);
  };

  // The item on the card: the one just graded while its feedback shows
  const item = reveal?.item ?? current;

  if (!item) return <Finished />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={items.length - left.length}
          labels={labels}
          total={items.length}
          totals={countResults(logs)}
        />
        {instructions && (
          <p className="px-1 text-sm text-muted">{instructions}</p>
        )}

        <FlipCard
          back={
            reveal && (
              <>
                <h2 className="border-b border-separator pb-4 text-muted">
                  {item.prompt}
                </h2>
                <TypingFeedback language={language} reveal={reveal} />
                <AttemptFooter
                  comesBackIn={left.indexOf(item.id)}
                  continueRef={continueRef}
                  counts={countResults(
                    attempts.flatMap((attempt) => attempt.logs),
                    item.id,
                  )}
                  isLast={left.length === 0}
                  labels={labels}
                  onContinue={next}
                />
              </>
            )
          }
          image={item.image}
          outcome={reveal?.outcome}
        >
          {item.hint && (
            <span className="mb-5 inline-block rounded-full bg-default px-3 py-1.5 text-xs font-semibold">
              {item.hint}
            </span>
          )}
          <h2 className="text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl">
            {item.prompt}
          </h2>

          <form
            className="mt-6 flex flex-col gap-3 border-t border-separator pt-6"
            onSubmit={submit}
          >
            <TextField
              fullWidth
              aria-label="Your answer"
              value={answer}
              onChange={setAnswer}
            >
              <Label className="sr-only">Your answer</Label>
              {/* Wraps long sentences, but an answer is one line: Enter checks it */}
              <TextArea
                ref={fieldRef}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                className="field-sizing-content min-h-14 resize-none py-3 font-word text-xl"
                enterKeyHint="go"
                lang={language}
                placeholder="Your answer"
                rows={2}
                spellCheck={false}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submit(event);
                }}
              />
            </TextField>
            <div className="flex items-center justify-between gap-3">
              {letters ? (
                <LetterKeys
                  fieldRef={fieldRef}
                  labels={labels}
                  letters={letters}
                  value={answer}
                  onChange={setAnswer}
                />
              ) : (
                <span />
              )}
              <Button
                type="button"
                variant="secondary"
                onPress={() => grade("pass")}
              >
                {labels.pass}
              </Button>
            </div>
            <p className="text-xs text-muted">
              <span className="hidden sm:inline">
                Press <Kbd>Enter</Kbd> to check.{" "}
              </span>
              Spacing is flexible; capitalization and spelling are not.
            </p>
          </form>
        </FlipCard>
      </div>
    </Layout.Body>
  );
}
