import type { FormEvent, KeyboardEvent } from "react";
import type { ExerciseProps } from "@/content/types";
import type { Typing, TypingItem } from "@/gen/exercises/typing/v1/typing_pb";
import type { PracticeOutcome } from "./practice";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Button, Kbd, Label, TextArea, TextField } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { articleOf, diagnoseMistake, type Article } from "./german";
import {
  matchAnswer,
  mostMissed,
  normalizeAnswer,
  spacedRetrieval,
  totalCounts,
  usePracticeProgress,
} from "./practice";

import { TypingProgressSchema } from "@/gen/exercises/typing/v1/typing_progress_pb";
import LoadingBody from "@/components/LoadingBody";
import AnswerComparison from "@/components/practice/AnswerComparison";
import AttemptFooter from "@/components/practice/AttemptFooter";
import { en as labels } from "@/components/practice/labels";
import LetterKeys from "@/components/practice/LetterKeys";
import OutcomeHeading from "@/components/practice/OutcomeHeading";
import { practiceCard } from "@/components/practice/practiceCard";
import PracticeProgress from "@/components/practice/PracticeProgress";
import RoundComplete from "@/components/practice/RoundComplete";

/** Letters offered as buttons, by the answers' language. */
const specialLetters: Record<string, string[] | undefined> = {
  de: ["ä", "ö", "ü", "ß"],
  da: ["æ", "ø", "å"],
};

/** The learner's gender color code, shared with the rest of the course. */
const articleColor: Record<Article, string> = {
  der: "text-masculine",
  die: "text-feminine",
  das: "text-neuter",
};

type Reveal = {
  item: TypingItem;
  outcome: PracticeOutcome;
  submitted: string;
  /** The answer shown: the one matched, or the main one after a miss. */
  shown: string;
};

/** Type the answer to each prompt; an item comes back until it's typed correctly twice. */
export default function TypingExercise({ content }: ExerciseProps<Typing>) {
  const { instructions, items, language } = content;
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const practice = usePracticeProgress(
    TypingProgressSchema,
    ids,
    spacedRetrieval,
  );
  const { round } = practice;
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const [answer, setAnswer] = useState("");
  const [reveal, setReveal] = useState<Reveal>();

  const current = items.find((item) => item.id === round.currentId);
  const upcoming = [round.currentId, ...round.queue].filter(Boolean);
  const letters = specialLetters[language];

  useEffect(() => {
    if (reveal) continueRef.current?.focus();
    else fieldRef.current?.focus();
  }, [reveal, round.currentId]);

  if (practice.status === "loading") return <LoadingBody />;

  const grade = (mode: "typed" | "pass") => {
    if (!current || reveal) return;
    const submitted = answer.trim();
    const matched =
      mode === "typed" ? matchAnswer(answer, current.answers) : undefined;
    const outcome: PracticeOutcome =
      mode === "pass" ? "pass" : matched ? "correct" : "mistake";

    practice.record(
      current.id,
      outcome,
      mode === "typed" ? submitted : undefined,
    );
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

  if (!item)
    return (
      <RoundComplete
        description="Every item was typed correctly twice. Your record below keeps every attempt, across all your practice."
        labels={labels}
        language={language}
        log={{
          entries: practice.log,
          describe: (id) => {
            const logged = items.find((entry) => entry.id === id);

            return (
              logged && { prompt: logged.prompt, expected: logged.answers[0] }
            );
          },
        }}
        record={totalCounts(ids, practice.countsById)}
        review={mostMissed(items, practice.countsById).map(
          ({ item: missed, misses }) => ({
            id: missed.id,
            answer: <Answer answer={missed.answers[0]} language={language} />,
            prompt: missed.prompt,
            misses,
          }),
        )}
        title={<>All {items.length} items cleared</>}
        onRestart={() => {
          practice.restart();
          next();
        }}
      />
    );

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={items.length - new Set(upcoming).size}
          labels={labels}
          total={items.length}
          totals={round.totals}
        />
        {practice.status === "error" && (
          <p className="rounded-xl bg-default px-4 py-3 text-sm" role="alert">
            {labels.loadError}
          </p>
        )}
        {instructions && (
          <p className="px-1 text-sm text-muted">{instructions}</p>
        )}

        <article className={practiceCard({ outcome: reveal?.outcome })}>
          {item.hint && (
            <span className="mb-5 inline-block rounded-full bg-default px-3 py-1.5 text-xs font-semibold">
              {item.hint}
            </span>
          )}
          <h2 className="text-2xl leading-snug font-semibold tracking-tight text-balance sm:text-3xl">
            {item.prompt}
          </h2>

          <div className="mt-6 border-t border-separator pt-6">
            {reveal ? (
              <div
                aria-atomic="true"
                aria-live="polite"
                className="flex flex-col gap-6"
              >
                <Feedback language={language} reveal={reveal} />
                <AttemptFooter
                  comesBackIn={upcoming.indexOf(item.id)}
                  continueRef={continueRef}
                  counts={practice.countsById[item.id]}
                  isLast={round.completed}
                  labels={labels}
                  onContinue={next}
                />
              </div>
            ) : (
              <form className="flex flex-col gap-3" onSubmit={submit}>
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
            )}
          </div>
        </article>
      </div>
    </Layout.Body>
  );
}

/** An answer, with a German noun's article in its gender color. */
function Answer({ answer, language }: { answer: string; language: string }) {
  const article = language === "de" ? articleOf(answer) : undefined;

  if (!article) return answer;

  return (
    <>
      <span className={articleColor[article]}>{article}</span>
      {answer.slice(article.length)}
    </>
  );
}

/** After an attempt: the answer, what was wrong with the learner's, and the note. */
function Feedback({ reveal, language }: { reveal: Reveal; language: string }) {
  const { item, outcome, submitted, shown } = reveal;
  const others = item.answers.filter((answer) => answer !== shown);

  return (
    <>
      <div>
        <OutcomeHeading labels={labels} outcome={outcome} />
        <p
          className="mt-2 font-word text-3xl leading-snug font-semibold tracking-tight sm:text-4xl"
          lang={language}
        >
          <Answer answer={shown} language={language} />
        </p>
        {others.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            Also accepted:{" "}
            {others.map((answer, i) => (
              <Fragment key={answer}>
                {i > 0 && " · "}
                <span
                  className="font-word text-base text-foreground"
                  lang={language}
                >
                  <Answer answer={answer} language={language} />
                </span>
              </Fragment>
            ))}
          </p>
        )}
      </div>

      {outcome === "mistake" && (
        // A miss is compared with the main answer only
        <AnswerComparison
          expected={item.answers[0]}
          labels={labels}
          language={language}
          submitted={submitted}
        >
          {language === "de" &&
            diagnoseMistake(
              normalizeAnswer(submitted),
              normalizeAnswer(item.answers[0]),
            )}
        </AnswerComparison>
      )}

      {item.note && (
        <p
          className="border-l-3 border-accent pl-4 font-word text-lg whitespace-pre-line"
          lang={language}
        >
          {item.note}
        </p>
      )}
    </>
  );
}
