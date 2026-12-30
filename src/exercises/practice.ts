import type { Message } from "@bufbuild/protobuf";
import type { GenMessage } from "@bufbuild/protobuf/codegenv2";
import type {
  LogEntry,
  PracticeCounts as SavedCounts,
  PracticeRound as SavedRound,
} from "@/gen/exercises/progress/v1/progress_pb";

import { create } from "@bufbuild/protobuf";

import { appendLog, logEntry } from "./log";
import { useProgress } from "./useProgress";

import {
  LogOutcome,
  PracticeCountsSchema,
  PracticeRoundSchema,
} from "@/gen/exercises/progress/v1/progress_pb";

/*
 * Shared machinery for retry-queue practice (typing, choice, concept cards):
 * per-item counters, the round queue, strict answer matching and the stored progress.
 */

/** A message's fields alone, for values that are worked out before they're saved. */
type Plain<T extends Message> = Omit<T, keyof Message>;

export type PracticeCounts = Plain<SavedCounts>;

export type PracticeOutcome = "correct" | "mistake" | "pass";

export type PracticeRound = Pick<
  SavedRound,
  "currentId" | "queue" | "completed"
> & { totals: PracticeCounts };

/** A mistake or pass comes back after up to this many other prompts. */
export const RETRY_GAP = 2;

export const emptyCounts = (): PracticeCounts => ({
  correct: 0,
  mistakes: 0,
  passes: 0,
});

/** Saved counters may come from older versions or another device; keep only safe counts. */
export function sanitizeCounts(
  counts: Partial<PracticeCounts> | undefined,
): PracticeCounts {
  const count = (value: unknown) =>
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0
      ? value
      : 0;

  return {
    correct: count(counts?.correct),
    mistakes: count(counts?.mistakes),
    passes: count(counts?.passes),
  };
}

export function incrementCounts(
  counts: Partial<PracticeCounts> | undefined,
  outcome: PracticeOutcome,
): PracticeCounts {
  const next = sanitizeCounts(counts);
  const field =
    outcome === "mistake"
      ? "mistakes"
      : outcome === "pass"
        ? "passes"
        : "correct";

  return { ...next, [field]: next[field] + 1 };
}

/** Lifetime totals over the given items, ignoring counters of items no longer in the content. */
export function totalCounts(
  ids: string[],
  countsById: Record<string, Partial<PracticeCounts> | undefined> | undefined,
) {
  return ids.reduce((totals, id) => {
    const counts = sanitizeCounts(countsById?.[id]);

    return {
      correct: totals.correct + counts.correct,
      mistakes: totals.mistakes + counts.mistakes,
      passes: totals.passes + counts.passes,
    };
  }, emptyCounts());
}

/** The items missed (mistakes + passes) most often, most-missed first. */
export function mostMissed<T extends { id: string }>(
  items: T[],
  countsById: Record<string, Partial<PracticeCounts> | undefined> | undefined,
  limit = 5,
) {
  return items
    .map((item) => {
      const counts = sanitizeCounts(countsById?.[item.id]);

      return { item, misses: counts.mistakes + counts.passes };
    })
    .filter(({ misses }) => misses > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, limit);
}

export function createRound(ids: string[]): PracticeRound {
  const uniqueIds = [...new Set(ids)];

  return {
    currentId: uniqueIds[0],
    queue: uniqueIds.slice(1),
    completed: uniqueIds.length === 0,
    totals: emptyCounts(),
  };
}

/** Start the items again without discarding accumulated attempt totals. */
export function restartRound(
  round: Partial<PracticeRound> | undefined,
  ids: string[],
): PracticeRound {
  return { ...createRound(ids), totals: sanitizeCounts(round?.totals) };
}

/** Restore only valid, unique stable IDs and fall back safely. */
export function restoreRound(
  saved: Partial<PracticeRound> | undefined,
  ids: string[],
): PracticeRound {
  if (!saved) return createRound(ids);

  const validIds = new Set(ids);
  const totals = sanitizeCounts(saved.totals);

  if (saved.completed) return { queue: [], completed: true, totals };

  const seen = new Set<string>();
  const savedCurrent =
    typeof saved.currentId === "string" && validIds.has(saved.currentId)
      ? saved.currentId
      : undefined;

  if (savedCurrent) seen.add(savedCurrent);

  const queue = (Array.isArray(saved.queue) ? saved.queue : []).filter((id) => {
    if (typeof id !== "string" || !validIds.has(id) || seen.has(id))
      return false;
    seen.add(id);

    return true;
  });
  const currentId = savedCurrent ?? queue.shift() ?? ids[0];

  return {
    currentId,
    queue: queue.filter((id) => id !== currentId),
    completed: !currentId,
    totals,
  };
}

/** Advance immediately; mistakes and passes retry once after up to RETRY_GAP prompts. */
export function advanceRound(
  round: PracticeRound,
  attemptedId: string,
  outcome: PracticeOutcome,
): PracticeRound {
  const scheduled = round.queue.filter((id) => id !== attemptedId);

  if (outcome !== "correct")
    scheduled.splice(Math.min(RETRY_GAP, scheduled.length), 0, attemptedId);

  return {
    currentId: scheduled[0],
    queue: scheduled.slice(1),
    completed: scheduled.length === 0,
    totals: incrementCounts(round.totals, outcome),
  };
}

/** Comparison is strict apart from Unicode form and whitespace; German capitalization counts. */
export function normalizeAnswer(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

/** The accepted answer the submission matches exactly, if any. */
export function matchAnswer(submitted: string, answers: string[]) {
  const given = normalizeAnswer(submitted);

  return answers.find((answer) => normalizeAnswer(answer) === given);
}

export type WordDiff = { word: string; same: boolean }[];

/**
 * Word-by-word comparison of a typed answer with the expected one (longest common
 * subsequence): which submitted words are wrong, and which expected words were missed.
 */
export function diffWords(submitted: string, expected: string) {
  const a = normalizeAnswer(submitted).split(" ").filter(Boolean);
  const b = normalizeAnswer(expected).split(" ").filter(Boolean);
  // common[i][j]: length of the longest common subsequence of a[i..] and b[j..]
  const common = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );

  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j]
          ? common[i + 1][j + 1] + 1
          : Math.max(common[i + 1][j], common[i][j + 1]);

  const submittedWords: WordDiff = [];
  const expectedWords: WordDiff = [];
  let i = 0;
  let j = 0;

  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      submittedWords.push({ word: a[i++], same: true });
      expectedWords.push({ word: b[j++], same: true });
    } else if (
      j < b.length &&
      (i >= a.length || common[i][j + 1] >= common[i + 1][j])
    )
      expectedWords.push({ word: b[j++], same: false });
    else submittedWords.push({ word: a[i++], same: false });
  }

  return { submitted: submittedWords, expected: expectedWords };
}

/** What every practice type's progress message has. */
type SavedPractice = Message & {
  items: Record<string, SavedCounts>;
  round?: SavedRound;
  log: LogEntry[];
};

const logOutcome: Record<PracticeOutcome, LogOutcome> = {
  correct: LogOutcome.CORRECT,
  mistake: LogOutcome.MISTAKE,
  pass: LogOutcome.PASS,
};

/** How an exercise kind keeps its round: typed recall uses `spacedRetrieval`. */
export type RoundRules<R extends PracticeRound> = {
  restore: (saved: Partial<R> | undefined, ids: string[]) => R;
  advance: (round: R, id: string, outcome: PracticeOutcome) => R;
  restart: (saved: Partial<R> | undefined, ids: string[]) => R;
};

/**
 * Spaced correct typed answers in a row an item needs in one round before it's cleared.
 * Repeated retrieval beats a single one, but only when retrievals are spaced: answers
 * about a minute apart barely help a week later (Roediger & Butler 2011, Fig. 2).
 */
export const REQUIRED_CORRECT = 2;

/**
 * The retry queue, plus each item's current run of spaced correct answers this round.
 * 0 marks an item just missed: its quick retry relearns it but doesn't count.
 */
export type SpacedRound = PracticeRound & Pick<SavedRound, "hits">;

/** Keep only safe counts for items still in the content. */
function restoreHits(saved: unknown, ids: string[]) {
  const hits: Record<string, number> = {};

  if (saved && typeof saved === "object")
    for (const id of ids) {
      const count = (saved as Record<string, unknown>)[id];

      if (
        typeof count === "number" &&
        Number.isSafeInteger(count) &&
        count >= 0
      )
        hits[id] = count;
    }

  return hits;
}

export function restoreSpacedRound(
  saved: Partial<SpacedRound> | undefined,
  ids: string[],
): SpacedRound {
  return { ...restoreRound(saved, ids), hits: restoreHits(saved?.hits, ids) };
}

/** A new round in content order. */
export function restartSpacedRound(
  saved: Partial<SpacedRound> | undefined,
  ids: string[],
): SpacedRound {
  return { ...restartRound(saved, ids), hits: {} };
}

/**
 * A miss restarts the item's run and retries it soon, while the feedback is fresh. That
 * retry comes from short-term memory, so it only sends the item to the end; each correct
 * answer from there counts, and one short of REQUIRED_CORRECT goes to the end again.
 */
export function advanceSpacedRound(
  round: SpacedRound,
  attemptedId: string,
  outcome: PracticeOutcome,
): SpacedRound {
  const hits = { ...round.hits };
  const next = advanceRound(round, attemptedId, outcome);

  if (outcome !== "correct") {
    hits[attemptedId] = 0;

    return { ...next, hits };
  }

  if (hits[attemptedId] === 0) delete hits[attemptedId];
  else {
    hits[attemptedId] = (hits[attemptedId] ?? 0) + 1;
    if (hits[attemptedId] >= REQUIRED_CORRECT) return { ...next, hits };
  }

  const scheduled = [next.currentId, ...next.queue].filter(
    (id): id is string => id !== undefined,
  );

  scheduled.push(attemptedId);

  return {
    ...next,
    currentId: scheduled[0],
    queue: scheduled.slice(1),
    completed: false,
    hits,
  };
}

/** Rounds for typed recall: each item must be produced from memory twice, spaced apart. */
export const spacedRetrieval: RoundRules<SpacedRound> = {
  restore: restoreSpacedRound,
  advance: advanceSpacedRound,
  restart: restartSpacedRound,
};

/** The progress of the practice exercise being shown, saved as its type's message. */
export function usePracticeProgress<
  P extends SavedPractice,
  R extends PracticeRound,
>(schema: GenMessage<P>, ids: string[], rules: RoundRules<R>) {
  const progress = useProgress(schema);
  const { items: countsById, log } = progress.value;
  // The saved round has the fields of every kind of round; each kind restores its own
  const restore = (saved: P) =>
    rules.restore(saved.round as Partial<R> | undefined, ids);
  const round = restore(progress.value);

  /** Count and log an attempt on the current item and move the queue on. */
  const record = (id: string, outcome: PracticeOutcome, answer?: string) =>
    progress.update((current) => {
      const saved = restore(current);
      // Another tab may have moved on; only advance from a round showing this item
      const next = rules.advance(
        saved.currentId === id ? saved : round,
        id,
        outcome,
      );

      current.items[id] = create(
        PracticeCountsSchema,
        incrementCounts(current.items[id], outcome),
      );
      current.round = create(PracticeRoundSchema, next);
      current.log = appendLog(
        current.log,
        logEntry(logOutcome[outcome], id, answer),
      );
    });

  const restart = () =>
    progress.update((current) => {
      current.round = create(
        PracticeRoundSchema,
        rules.restart(current.round as Partial<R> | undefined, ids),
      );
      current.log = appendLog(current.log, logEntry(LogOutcome.RESTART));
    });

  return { status: progress.status, round, countsById, log, record, restart };
}

/**
 * Rounds where one correct attempt clears an item; misses still come back after
 * RETRY_GAP prompts. For choice, where repeating the same choice right away would only test
 * short-term memory, and for concept cards.
 */
export const singleRetrieval: RoundRules<PracticeRound> = {
  restore: restoreRound,
  advance: advanceRound,
  restart: restartRound,
};
