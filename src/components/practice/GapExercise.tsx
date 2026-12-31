import type { ReactNode } from "react";
import type { useGapAnswers } from "@/hooks/useGapAnswers";
import type { Gap } from "@/utils/gaps";

import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import GappedText from "@/components/practice/GappedText";
import { en as labels } from "@/components/practice/labels";
import { practiceCard } from "@/components/practice/practiceCard";
import PracticeProgress from "@/components/practice/PracticeProgress";
import SeeResults from "@/components/practice/SeeResults";

/**
 * The frame of an exercise with gaps: the text, a card about the active gap, and the reveal once
 * every gap is filled. The view passes in what the learner chooses from.
 */
export default function GapExercise({
  content,
  practice,
  children,
}: {
  content: {
    language: string;
    instructions?: string;
    text: string;
    gaps: (Gap & { note?: string })[];
  };
  practice: ReturnType<typeof useGapAnswers>;
  /** The options, until the answers are revealed. */
  children: ReactNode;
}) {
  const { gaps, instructions, language, text } = content;
  const { activeId, answers, revealed, totals } = practice;

  const index = gaps.findIndex((gap) => gap.id === activeId);
  const active = gaps[index];
  const filled = gaps.filter((gap) => answers[gap.id]).length;
  const right = gaps.filter((gap) => answers[gap.id] === gap.answer).length;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        <PracticeProgress
          done={filled}
          labels={labels}
          total={gaps.length}
          totals={totals}
        />
        {instructions && (
          <p className="px-1 text-sm text-muted">{instructions}</p>
        )}
        <GappedText
          activeId={activeId}
          answers={answers}
          gaps={gaps}
          language={language}
          revealed={revealed}
          text={text}
          onSelect={practice.select}
        />

        <article className={practiceCard({ class: "py-5 sm:py-6" })}>
          {revealed && (
            <p className="mb-4 text-xl font-semibold" role="status">
              {right} of {gaps.length} right
            </p>
          )}
          {active && (
            <h2 className="font-semibold text-accent">
              Gap {index + 1}
              {active.prompt && (
                <>
                  : <span lang={language}>{active.prompt}</span>
                </>
              )}
            </h2>
          )}
          {revealed ? (
            active && (
              <div className="mt-2" lang={language}>
                <p className="font-word text-lg">{active.answer}</p>
                {active.note && (
                  <p className="mt-2 border-l-3 border-accent pl-4 text-sm whitespace-pre-line">
                    {active.note}
                  </p>
                )}
              </div>
            )
          ) : (
            <div className="mt-4">{children}</div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-separator pt-5">
            {revealed ? (
              <>
                <p className="text-xs text-muted">
                  Tap a gap to see why its answer fits.
                </p>
                <SeeResults />
              </>
            ) : (
              <>
                <p className="text-xs text-muted">
                  {filled < gaps.length
                    ? `${gaps.length - filled} still to fill. Tap a gap to change it.`
                    : "All filled. You can still change any gap."}
                </p>
                <Button
                  isDisabled={filled < gaps.length}
                  onPress={practice.reveal}
                >
                  Reveal answers
                </Button>
              </>
            )}
          </div>
        </article>
      </div>
    </Layout.Body>
  );
}
