import { tv } from "tailwind-variants";

/** The raised card practice prompts sit on; its border takes the colour of the last attempt. */
export const practiceCard = tv({
  base: "rounded-3xl border bg-surface px-6 py-7 shadow-[0_1px_2px_oklch(0.25_0.045_268/0.06),0_12px_32px_-12px_oklch(0.25_0.045_268/0.18)] transition-colors motion-reduce:transition-none sm:px-9 sm:py-9 dark:shadow-none",
  variants: {
    outcome: {
      none: "border-separator",
      correct: "border-success/60",
      mistake: "border-danger/60",
      pass: "border-accent/50",
    },
  },
  defaultVariants: { outcome: "none" },
});
