import type { PracticeCounts, PracticeOutcome } from "@/exercises/practice";

/** Interface text of the shared practice components, in the language a view is shown in. */
export type PracticeLabels = {
  outcome: Record<PracticeOutcome, string>;
  progress: string;
  /** Accessible text of the progress bar. */
  done: (done: number, total: number) => string;
  totals: string;
  tally: Record<keyof PracticeCounts, string>;
  /** Where the item goes next: -1 once it's cleared for this round. */
  comesBack: (inPrompts: number, isLast: boolean) => string;
  history: (counts: PracticeCounts) => string;
  continue: string;
  seeResults: string;
  pass: string;
  yourAnswer: string;
  solution: string;
  letters: string;
  typeLetter: (letter: string) => string;
  roundComplete: string;
  record: {
    correct: string;
    mistakes: string;
    passes: string;
    accuracy: string;
  };
  review: string;
  misses: (count: number) => string;
  practiseAgain: string;
  copyLog: string;
  logCopied: string;
  copyFailed: string;
  browse: string;
  loadError: string;
};

const count = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export const en: PracticeLabels = {
  outcome: {
    correct: "Correct",
    mistake: "Not quite",
    pass: "Here it is — study this one",
  },
  progress: "Exercise progress",
  done: (done, total) => `${done} of ${total} items done`,
  totals: "Practice totals",
  tally: { correct: "correct", mistakes: "mistakes", passes: "passes" },
  comesBack: (n, isLast) =>
    n < 0
      ? isLast
        ? "That was the last item of the round."
        : "Cleared for this round."
      : n === 0
        ? "It comes back next."
        : `It comes back after ${count(n, "more item", "more items")}.`,
  history: (c) =>
    `This item so far: ${c.correct} correct · ${count(c.mistakes, "mistake", "mistakes")} · ${count(c.passes, "pass", "passes")}`,
  continue: "Continue",
  seeResults: "See results",
  pass: "Pass",
  yourAnswer: "You wrote",
  solution: "Answer",
  letters: "Special letters",
  typeLetter: (letter) => `Type ${letter}`,
  roundComplete: "Round complete",
  record: {
    correct: "Correct",
    mistakes: "Mistakes",
    passes: "Passes",
    accuracy: "Accuracy",
  },
  review: "Worth another look",
  misses: (n) => count(n, "miss", "misses"),
  practiseAgain: "Practise again",
  copyLog: "Copy log",
  logCopied: "Copied",
  copyFailed: "Couldn’t copy",
  browse: "Browse course",
  loadError:
    "Progress could not be loaded. You can still practise, but this attempt may not be saved.",
};
