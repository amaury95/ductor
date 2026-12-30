import type { DescribeItem } from "./log";

/* What the gap exercises work out from their text. Only types are imported, so the tests can run this file in Node. */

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

/** The text and its gaps for the log. A gap with a question is shown with its own sentence. */
export const gapsForLog = (text: string, gaps: Gap[]) => ({
  context: text.replace(marker, (gap, id) => {
    const index = gaps.findIndex((g) => g.id === id);

    return index < 0 ? gap : `[${index + 1}]`;
  }),
  describe: ((id) => {
    const index = gaps.findIndex((gap) => gap.id === id);

    if (index < 0) return undefined;
    const { answer, prompt } = gaps[index];
    const sentence = text
      .split("\n")
      .find((line) => line.includes(`{{${id}}}`))
      ?.replace(marker, "___");

    return {
      prompt: prompt ? `${prompt} ${sentence}` : `Gap ${index + 1}`,
      expected: answer,
    };
  }) satisfies DescribeItem,
});
