import type { Gap } from "@/utils/gaps";

import clsx from "clsx";
import { useEffect, useRef } from "react";

import { practiceCard } from "@/components/practice/practiceCard";
import { gapParts } from "@/utils/gaps";

/** A text whose gaps are buttons, scrolled to the active one. Right and wrong only show once revealed. */
export default function GappedText({
  text,
  gaps,
  answers,
  activeId,
  revealed,
  language,
  onSelect,
}: {
  text: string;
  gaps: Gap[];
  /** What the learner put in each gap, by gap ID. */
  answers: Record<string, string>;
  activeId?: string;
  revealed: boolean;
  language: string;
  onSelect: (id: string) => void;
}) {
  const boxRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  // Scroll only the box: moving the page would push the options out of sight
  useEffect(() => {
    const box = boxRef.current;
    const gap = activeRef.current;

    if (!box || !gap) return;
    const top = gap.offsetTop - (box.clientHeight - gap.offsetHeight) / 2;

    box.scrollTo({ top: Math.max(0, top) });
  }, [activeId]);

  return (
    <section
      ref={boxRef}
      aria-label="Text"
      className={practiceCard({
        // relative: the gaps' offsetTop is measured from this box
        class:
          "relative max-h-[40vh] overflow-y-auto py-5 sm:max-h-[45vh] sm:py-6",
      })}
    >
      <p
        className="font-word text-lg leading-9 whitespace-pre-wrap"
        lang={language}
      >
        {gapParts(text, gaps).map((part, i) => {
          if (typeof part === "string") return part;
          const { id, answer } = part;
          const chosen = answers[id];
          const correct = chosen === answer;
          const active = id === activeId;

          return (
            <button
              key={i}
              ref={active ? activeRef : undefined}
              aria-current={active || undefined}
              className={clsx(
                "mx-0.5 inline min-w-14 cursor-pointer rounded-lg px-2 py-0.5 leading-6 ring-accent outline-none focus-visible:ring-2",
                active && "ring-2",
                !revealed
                  ? "bg-accent-soft text-accent-soft-foreground"
                  : correct
                    ? "bg-success-soft text-success-soft-foreground"
                    : "bg-danger-soft text-danger-soft-foreground",
              )}
              type="button"
              onClick={() => onSelect(id)}
            >
              <span className="sr-only" lang="en">
                Gap {gaps.indexOf(part) + 1}
                {revealed && (correct ? ", correct" : ", wrong")}:{" "}
              </span>
              {revealed && !correct ? (
                <>
                  <s className="opacity-70">{chosen}</s> <b>{answer}</b>
                </>
              ) : (
                (chosen ?? (
                  <>
                    <span className="sr-only" lang="en">
                      empty
                    </span>
                    <span
                      aria-hidden
                      className="px-2 font-sans text-sm opacity-70"
                    >
                      {gaps.indexOf(part) + 1}
                    </span>
                  </>
                ))
              )}
            </button>
          );
        })}
      </p>
    </section>
  );
}
