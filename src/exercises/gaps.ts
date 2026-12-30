import type { Log } from "../gen/exercises/progress/v1/progress_pb.ts";

// Relative with its extension, so the tests can run this file directly in Node
import { Result } from "../gen/exercises/progress/v1/progress_pb.ts";

/* What the gap exercises work out from their text and the learner's logs. */

/** What every kind of gap has. */
export type Gap = { id: string; answer: string; prompt?: string };

const marker = /\{\{([a-z0-9-]+)\}\}/g;

/** The text split at its {{gap-id}} markers: plain texts, and the gaps between them. */
export function gapParts<G extends Gap>(text: string, gaps: G[]) {
  const parts: (string | G)[] = [];
  let last = 0;

  for (const match of text.matchAll(marker)) {
    const gap = gaps.find(({ id }) => id === match[1]);

    // Unknown markers stay as text, so a content typo is visible rather than hidden
    if (!gap) continue;
    parts.push(text.slice(last, match.index), gap);
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));

  return parts.filter((part) => part !== "");
}

/** The gap to go to after `id`: the next empty one, from the start again after the last. */
export function nextEmptyGap(
  gaps: Gap[],
  answers: Record<string, string>,
  id?: string,
) {
  const after = gaps.findIndex((gap) => gap.id === id) + 1;

  return [...gaps.slice(after), ...gaps.slice(0, after)].find(
    (gap) => !answers[gap.id],
  )?.id;
}

/** What the learner put in each gap, by gap ID, and whether the answers were revealed and graded. */
export function gapAnswers(logs: Log[]) {
  const answers: Record<string, string> = {};

  for (const { data } of logs)
    if (data.case === "chosen") answers[data.value.itemId] = data.value.option;

  return {
    answers,
    revealed: logs.some(
      ({ result }) => result !== Result.UNSPECIFIED && result !== Result.DRAFT,
    ),
  };
}
