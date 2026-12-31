import type { ReactNode } from "react";
import type { PracticeOutcome } from "@/utils/practice";

import clsx from "clsx";
import { useState } from "react";

import { practiceCard } from "@/components/practice/practiceCard";
import { picturePage } from "@/utils/urls";

/** A card with the prompt on the front, which turns over once there is a back to show. */
export default function FlipCard({
  image,
  outcome,
  back,
  children,
}: {
  /** Address of a picture for the front. The card works without it if it can't load. */
  image?: string;
  outcome?: PracticeOutcome;
  back?: ReactNode;
  /** The front. */
  children: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();
  const shown = image !== failed ? image : undefined;

  return (
    <div className="perspective-distant">
      <div
        className={clsx(
          "grid transform-3d",
          back && "rotate-y-180 animate-flip motion-reduce:animate-none",
        )}
      >
        <article
          // Hidden once the card is edge-on: some browsers keep showing buttons through the back
          className={practiceCard({
            class: [
              "col-start-1 row-start-1 min-w-0 backface-hidden",
              back && "invisible transition-[visibility] duration-210",
            ],
          })}
          inert={Boolean(back)}
        >
          {shown && (
            // No alternative text: the prompt says what the learner needs
            <img
              key={shown}
              alt=""
              className="mb-6 h-40 w-full rounded-2xl bg-surface-secondary object-contain sm:h-56"
              src={shown}
              onError={() => setFailed(shown)}
            />
          )}
          {children}
        </article>
        {back && (
          <article
            className={practiceCard({
              outcome,
              class:
                "col-start-1 row-start-1 flex min-w-0 rotate-y-180 flex-col backface-hidden",
            })}
          >
            <div
              aria-atomic="true"
              aria-live="polite"
              className="flex grow flex-col gap-6"
            >
              {back}
            </div>
            {shown && (
              <a
                className="mt-4 self-start text-xs text-muted underline"
                href={picturePage(shown)}
                rel="noreferrer"
                target="_blank"
              >
                Picture: Wikimedia Commons
              </a>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
