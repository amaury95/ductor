import type { TypingItem } from "@/gen/exercises/typing/v1/typing_pb";
import type { PracticeOutcome } from "@/utils/practice";

import { Fragment } from "react";

import AnswerComparison from "@/components/practice/AnswerComparison";
import { en as labels } from "@/components/practice/labels";
import OutcomeHeading from "@/components/practice/OutcomeHeading";
import { articleOf, diagnoseMistake, type Article } from "@/utils/german";
import { normalizeAnswer } from "@/utils/practice";

/** The learner's gender color code, shared with the rest of the course. */
const articleColor: Record<Article, string> = {
  der: "text-masculine",
  die: "text-feminine",
  das: "text-neuter",
};

export type TypedReveal = {
  item: TypingItem;
  outcome: PracticeOutcome;
  submitted: string;
  /** The answer shown: the one matched, or the main one after a miss. */
  shown: string;
};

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
export default function TypingFeedback({
  reveal,
  language,
}: {
  reveal: TypedReveal;
  language: string;
}) {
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
