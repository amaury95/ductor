import type { ExerciseProps } from "@/content/types";
import type { ConceptCards } from "@/gen/exercises/self_check/v1/concept_cards_pb";
import type { PracticeOutcome } from "./practice";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Xmark } from "@gravity-ui/icons";
import { Button, Label, TextArea, TextField } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import { itemsLeft, resultOf } from "./practice";
import { countResults } from "./progress";
import { useProgress } from "./useProgress";

import FlipCard from "@/components/practice/FlipCard";
import { en as labels } from "@/components/practice/labels";
import OutcomeHeading from "@/components/practice/OutcomeHeading";
import PracticeProgress from "@/components/practice/PracticeProgress";
import { Finished } from "@/components/practice/SeeResults";

/*
 * Free recall of a principle or technique, graded by the learner. Ideas can't be matched
 * letter for letter like vocabulary, so the learner recalls (ideally writing a few words)
 * and says whether they know it before the card turns over. The answer can still show that
 * they missed it. The first successful recall clears a card, and a missed one comes back.
 * Behaviour modelling works best when the learning points are rules behind the behaviour
 * (Taylor et al. 2005), which is what these cards hold.
 */

/** Recall a principle from memory, say whether you know it, and check yourself on the back. */
export default function ConceptCardsExercise({
  content,
}: ExerciseProps<ConceptCards>) {
  const { cards, intro } = content;
  const ids = useMemo(() => cards.map((card) => card.id), [cards]);
  const { logs, add } = useProgress();
  const left = useMemo(() => itemsLeft(ids, logs), [ids, logs]);
  const [note, setNote] = useState("");
  /** What the learner said on the front. Set while the back shows. */
  const [claim, setClaim] = useState<"correct" | "pass">();
  const nextRef = useRef<HTMLButtonElement>(null);

  const card = cards.find((entry) => entry.id === left[0]);

  useEffect(() => {
    if (claim) nextRef.current?.focus();
  }, [claim]);

  if (!card) return <Finished />;

  const next = (outcome: PracticeOutcome) => {
    add({
      result: resultOf[outcome],
      data: {
        case: "recalled",
        value: { itemId: card.id, text: note.trim() },
      },
    });
    setNote("");
    setClaim(undefined);
  };

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={cards.length - left.length}
          labels={labels}
          total={cards.length}
          totals={countResults(logs)}
        />
        {intro && <p className="px-1 text-sm text-muted">{intro}</p>}

        <FlipCard
          back={
            claim && (
              <>
                <h2 className="border-b border-separator pb-4 text-muted">
                  {card.prompt}
                </h2>
                {claim === "pass" && (
                  <OutcomeHeading labels={labels} outcome={claim} />
                )}
                {note.trim() && (
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                      You recalled
                    </p>
                    <p className="mt-1 whitespace-pre-line">{note.trim()}</p>
                  </div>
                )}
                <div className="rounded-2xl bg-surface-secondary px-4 py-3">
                  <p className="text-lg font-medium">{card.answer}</p>
                  {card.example && (
                    <p className="mt-2 text-sm">
                      <span className="font-semibold">Example:</span>{" "}
                      {card.example}
                    </p>
                  )}
                  {card.source && (
                    <p className="mt-2 text-xs text-muted">{card.source}</p>
                  )}
                </div>

                <div className="mt-auto flex justify-end gap-2 border-t border-separator pt-5">
                  {claim === "correct" && (
                    <Button variant="secondary" onPress={() => next("mistake")}>
                      <Xmark />
                      Missed
                    </Button>
                  )}
                  <Button ref={nextRef} onPress={() => next(claim)}>
                    Next
                    <ArrowRight />
                  </Button>
                </div>
              </>
            )
          }
          image={card.image}
          outcome={claim}
        >
          <h2 className="text-xl leading-relaxed font-semibold text-balance sm:text-2xl">
            {card.prompt}
          </h2>

          <form
            className="mt-6 flex flex-col gap-3 border-t border-separator pt-5"
            onSubmit={(event) => {
              event.preventDefault();
              setClaim("correct");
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
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onPress={() => setClaim("pass")}
              >
                I don’t know
              </Button>
              <Button type="submit">
                <Check />
                OK
              </Button>
            </div>
          </form>
        </FlipCard>
      </div>
    </Layout.Body>
  );
}
