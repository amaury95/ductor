import type { LogEntry } from "../gen/exercises/progress/v1/progress_pb.ts";
import type { PracticeCounts } from "./practice";

import { create } from "@bufbuild/protobuf";
import { timestampDate, timestampNow } from "@bufbuild/protobuf/wkt";

// Relative with its extension, so the tests can run this file directly in Node
import {
  LogEntrySchema,
  LogOutcome,
} from "../gen/exercises/progress/v1/progress_pb.ts";

/*
 * The activity log of one exercise, kept in its stored progress under `log`, which a learner
 * can copy as plain text for a tutor. Entries hold IDs rather than prompts, to keep
 * progress small: the text comes from the content at export.
 */

/** What the log says about an item, from the content. Missing if it's no longer there. */
export type DescribeItem = (
  id: string,
) => { prompt: string; expected?: string } | undefined;

/** The newest entries kept per exercise, so the saved progress can't grow without limit. */
export const MAX_LOG_ENTRIES = 500;

const outcomes: Record<number, string> = {
  [LogOutcome.CORRECT]: "Correct",
  [LogOutcome.MISTAKE]: "Mistake",
  [LogOutcome.PASS]: "Passed",
  [LogOutcome.VIEWED]: "Viewed",
  [LogOutcome.READ]: "Marked as read",
  [LogOutcome.UNREAD]: "Marked as unread",
  [LogOutcome.LISTENED]: "Listened to the end",
  [LogOutcome.REACHED]: "Read up to",
};

const attempts = new Set<LogOutcome>([
  LogOutcome.CORRECT,
  LogOutcome.MISTAKE,
  LogOutcome.PASS,
]);

export function logEntry(
  outcome: LogOutcome,
  id?: string,
  answer?: string,
): LogEntry {
  return create(LogEntrySchema, {
    at: timestampNow(),
    outcome,
    id,
    answer,
  });
}

export function appendLog(log: LogEntry[], ...entries: LogEntry[]) {
  return [...log, ...entries].slice(-MAX_LOG_ENTRIES);
}

const pad = (n: number) => String(n).padStart(2, "0");

const formatDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Year first and in the learner's time zone, so it reads the same for any tutor. */
const formatTime = (date: Date) =>
  `${formatDay(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const heading = (text: string, underline: string) =>
  `${text}\n${underline.repeat(text.length)}`;

const accuracy = ({ correct, mistakes, passes }: PracticeCounts) =>
  `${Math.round((correct / (correct + mistakes + passes || 1)) * 100)}% accuracy`;

const tally = (counts: PracticeCounts) =>
  `${counts.correct} correct, ${counts.mistakes} ${counts.mistakes === 1 ? "mistake" : "mistakes"}, ${counts.passes} passed (${accuracy(counts)})`;

function formatEntry(entry: LogEntry, n: number, describe?: DescribeItem) {
  const title = `${n}. ${entry.at ? formatTime(timestampDate(entry.at)) : ""}  ${outcomes[entry.outcome]}`;
  const item = entry.id === undefined ? undefined : describe?.(entry.id);
  const prompt = item?.prompt ?? entry.id;

  if (!attempts.has(entry.outcome))
    return prompt ? `${title}: ${oneLine(prompt)}` : title;

  const lines = [title];

  if (prompt) lines.push(`   Task:     ${oneLine(prompt)}`);
  if (entry.answer !== undefined)
    lines.push(`   Answer:   ${oneLine(entry.answer)}`);
  if (entry.outcome !== LogOutcome.CORRECT && item?.expected)
    lines.push(`   Expected: ${oneLine(item.expected)}`);

  return lines.join("\n");
}

/** How many of a round's items were right on their first attempt. */
function firstTry(round: LogEntry[]) {
  const first = new Map<string, LogOutcome>();

  for (const entry of round)
    if (
      attempts.has(entry.outcome) &&
      entry.id !== undefined &&
      !first.has(entry.id)
    )
      first.set(entry.id, entry.outcome);

  const right = [...first.values()].filter(
    (outcome) => outcome === LogOutcome.CORRECT,
  );

  return first.size
    ? `first try: ${right.length}/${first.size} items right`
    : "";
}

/** Entries grouped by round: each restart begins a new one. */
function splitRounds(entries: LogEntry[]) {
  const rounds: LogEntry[][] = [[]];

  for (const entry of entries)
    if (entry.outcome === LogOutcome.RESTART) rounds.push([]);
    else rounds[rounds.length - 1].push(entry);

  return rounds.filter((round) => round.length > 0);
}

/** The log as text a tutor can read: what was asked, what was answered, and when. */
export function formatLog({
  title,
  course,
  context,
  entries,
  describe,
  record,
  exportedAt = new Date(),
}: {
  title: string;
  /** Where the exercise sits in the course. */
  course?: string;
  /** Text the items refer to, such as a shared passage. */
  context?: string;
  entries: LogEntry[];
  describe?: DescribeItem;
  /** Lifetime counts of a practice exercise, which also cover attempts not in this log. */
  record?: PracticeCounts;
  exportedAt?: Date;
}) {
  const logged = entries.filter((entry) => attempts.has(entry.outcome));
  const summary: string[] = [];

  if (record) summary.push(`Record across all practice: ${tally(record)}`);
  if (logged.length) {
    const count = (outcome: LogOutcome) =>
      logged.filter((entry) => entry.outcome === outcome).length;

    summary.push(
      `In this log: ${tally({ correct: count(LogOutcome.CORRECT), mistakes: count(LogOutcome.MISTAKE), passes: count(LogOutcome.PASS) })}`,
    );
  }

  const earlier = record
    ? record.correct + record.mistakes + record.passes - logged.length
    : 0;

  if (earlier > 0)
    summary.push(
      `${earlier} earlier ${earlier === 1 ? "attempt is" : "attempts are"} not listed here.`,
    );

  // Correct answers are left out to keep the log short (the summaries count them)
  const rounds = splitRounds(entries).map((round, i) => {
    const score = firstTry(round);
    const listed = round.filter(
      (entry) => entry.outcome !== LogOutcome.CORRECT,
    );

    return [
      heading(
        logged.length
          ? `Round ${i + 1}${score ? `, ${score}` : ""}`
          : "Activity",
        "-",
      ),
      ...(listed.length
        ? listed.map((entry, n) => formatEntry(entry, n + 1, describe))
        : ["No mistakes."]),
    ].join("\n\n");
  });

  return `${[
    [
      heading("Ductor exercise log", "="),
      `Exercise: ${title}`,
      ...(course ? [`Course:   ${course}`] : []),
      `Exported: ${formatTime(exportedAt)}`,
    ].join("\n"),
    ...(summary.length
      ? [[heading("Summary", "-"), ...summary].join("\n")]
      : []),
    ...(context ? [`${heading("Text", "-")}\n${context.trim()}`] : []),
    ...(rounds.length ? rounds : ["Nothing has been recorded yet."]),
  ].join("\n\n")}\n`;
}
