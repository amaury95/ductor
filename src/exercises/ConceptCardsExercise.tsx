import type { ExerciseProps } from "@/content/types";
import type {
  ConceptCards,
  ConceptCard,
} from "@/gen/exercises/self_check/v1/concept_cards_pb";
import type { PracticeOutcome } from "./practice";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Xmark } from "@gravity-ui/icons";
import { Button, Label, TextArea, TextField } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import {
  mostMissed,
  spacedRetrieval,
  totalCounts,
  usePracticeProgress,
} from "./practice";

import { ConceptCardsProgressSchema } from "@/gen/exercises/self_check/v1/concept_cards_progress_pb";
import LoadingBody from "@/components/LoadingBody";
import AttemptFooter from "@/components/practice/AttemptFooter";
import { en as labels } from "@/components/practice/labels";
import { practiceCard } from "@/components/practice/practiceCard";
import PracticeProgress from "@/components/practice/PracticeProgress";
import RoundComplete from "@/components/practice/RoundComplete";

/*
 * Free recall of a principle or technique, graded by the learner. Ideas can't be matched
 * letter for letter like vocabulary, so the learner recalls (ideally writing a few words),
 * reveals the answer and says honestly whether they had it. Rounds use the shared spaced
 * recall rules: two spaced "I had it" answers clear a card (Roediger & Butler 2011;
 * Dunlosky et al. 2013). Behaviour modelling works best when the learning points are rules
 * behind the behaviour (Taylor et al. 2005), which is what these cards hold.
 */

type Reveal = {
  card: ConceptCard;
  note: string;
  outcome?: PracticeOutcome;
};

/** Recall a principle from memory, reveal it, and grade yourself honestly. */
export default function ConceptCardsExercise({
  content,
}: ExerciseProps<ConceptCards>) {
  const { cards, intro } = content;
  const ids = useMemo(() => cards.map((card) => card.id), [cards]);
  const practice = usePracticeProgress(
    ConceptCardsProgressSchema,
    ids,
    spacedRetrieval,
  );
  const { round } = practice;
  const [note, setNote] = useState("");
  const [reveal, setReveal] = useState<Reveal>();
  const continueRef = useRef<HTMLButtonElement>(null);
  const gradeRef = useRef<HTMLButtonElement>(null);

  const current = cards.find((card) => card.id === round.currentId);
  const card = reveal?.card ?? current;
  const upcoming = [round.currentId, ...round.queue].filter(Boolean);

  useEffect(() => {
    if (reveal?.outcome) continueRef.current?.focus();
    else if (reveal) gradeRef.current?.focus();
  }, [reveal]);

  if (practice.status === "loading") return <LoadingBody />;

  if (!card)
    return (
      <RoundComplete
        description="You recalled every idea twice, spaced apart. Your record carries over to the next round."
        labels={labels}
        language="en"
        log={{
          entries: practice.log,
          describe: (id) => {
            const logged = cards.find((entry) => entry.id === id);

            return logged && { prompt: logged.prompt, expected: logged.answer };
          },
        }}
        record={totalCounts(ids, practice.countsById)}
        review={mostMissed(cards, practice.countsById).map(
          ({ item, misses }) => ({
            id: item.id,
            answer: item.answer,
            prompt: item.prompt,
            misses,
          }),
        )}
        title={`All ${cards.length} ideas recalled`}
        onRestart={() => {
          practice.restart();
          setReveal(undefined);
          setNote("");
        }}
      />
    );

  const grade = (outcome: PracticeOutcome) => {
    if (!reveal || reveal.outcome) return;
    practice.record(reveal.card.id, outcome, reveal.note || undefined);
    setReveal({ ...reveal, outcome });
  };

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={cards.length - new Set(upcoming).size}
          labels={labels}
          total={cards.length}
          totals={round.totals}
        />
        {practice.status === "error" && (
          <p className="rounded-xl bg-default px-4 py-3 text-sm" role="alert">
            {labels.loadError}
          </p>
        )}
        {intro && <p className="px-1 text-sm text-muted">{intro}</p>}

        <article className={practiceCard({ outcome: reveal?.outcome })}>
          <h2 className="text-xl leading-relaxed font-semibold text-balance sm:text-2xl">
            {card.prompt}
          </h2>

          <div className="mt-6 border-t border-separator pt-5">
            {!reveal ? (
              <form
                className="flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (current) setReveal({ card: current, note: note.trim() });
                }}
              >
                <TextField
                  fullWidth
                  aria-label="Your recall"
                  value={note}
                  onChange={setNote}
                >
                  <Label className="sr-only">Your recall</Label>
                  <TextArea
                    className="min-h-20 resize-none leading-relaxed"
                    placeholder="Recall it in a few words (optional, but it sticks better)"
                    rows={2}
                  />
                </TextField>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-muted">
                    Try to recall before revealing.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onPress={() => {
                        if (!current) return;
                        practice.record(current.id, "pass");
                        setReveal({ card: current, note: "", outcome: "pass" });
                      }}
                    >
                      {labels.pass}
                    </Button>
                    <Button type="submit">Reveal</Button>
                  </div>
                </div>
              </form>
            ) : (
              <div
                aria-atomic="true"
                aria-live="polite"
                className="flex flex-col gap-4"
              >
                {reveal.note && (
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                      You recalled
                    </p>
                    <p className="mt-1 whitespace-pre-line">{reveal.note}</p>
                  </div>
                )}
                <div className="rounded-2xl bg-surface-secondary px-4 py-3">
                  <p className="text-lg font-medium">{reveal.card.answer}</p>
                  {reveal.card.example && (
                    <p className="mt-2 text-sm">
                      <span className="font-semibold">Example:</span>{" "}
                      {reveal.card.example}
                    </p>
                  )}
                  {reveal.card.source && (
                    <p className="mt-2 text-xs text-muted">
                      {reveal.card.source}
                    </p>
                  )}
                </div>

                {!reveal.outcome ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-semibold">
                      Did you have the core idea?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        ref={gradeRef}
                        variant="secondary"
                        onPress={() => grade("mistake")}
                      >
                        <Xmark />
                        Not yet
                      </Button>
                      <Button onPress={() => grade("correct")}>
                        <Check />I had it
                      </Button>
                    </div>
                  </div>
                ) : (
                  <AttemptFooter
                    comesBackIn={upcoming.indexOf(reveal.card.id)}
                    continueRef={continueRef}
                    counts={practice.countsById?.[reveal.card.id]}
                    isLast={round.completed}
                    labels={labels}
                    onContinue={() => {
                      setNote("");
                      setReveal(undefined);
                    }}
                  />
                )}
              </div>
            )}
          </div>
        </article>
      </div>
    </Layout.Body>
  );
}
