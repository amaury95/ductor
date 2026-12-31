import type { JsonValue, MessageInitShape } from "@bufbuild/protobuf";
import type { Attempt, Log } from "../gen/exercises/progress/v1/progress_pb.ts";

import { create, fromJson } from "@bufbuild/protobuf";
import { timestampNow } from "@bufbuild/protobuf/wkt";

// Relative with its extension, so the tests can run this file directly in Node
import {
  AttemptSchema,
  LogSchema,
  ProgressSchema,
  Result,
} from "../gen/exercises/progress/v1/progress_pb.ts";

/*
 * Progress is a list of attempts, each a list of logs. Nothing else is saved: what an exercise shows
 * is worked out from the logs of its last attempt.
 */

export type LogData = Exclude<Log["data"], { case: undefined }>;

/** What a view logs. The time is added. */
export type NewLog = {
  /** Left out when there is nothing to grade. */
  result?: Result;
  data: MessageInitShape<typeof LogSchema>["data"];
};

export const newAttempt = () =>
  create(AttemptSchema, { startedAt: timestampNow() });

/** An exercise that nobody has worked on yet. `id` is its key. */
export const newProgress = (id: string) =>
  create(ProgressSchema, { id, attempts: [newAttempt()] });

/** Progress as it's saved. It may hold fields of another version. */
export const readProgress = (saved: JsonValue) =>
  fromJson(ProgressSchema, saved, { ignoreUnknownFields: true });

export const isFinished = ({ logs }: Attempt) =>
  logs.at(-1)?.data.case === "finished";

/** The latest log of one kind. */
export function latest<Case extends LogData["case"]>(logs: Log[], kind: Case) {
  const data = logs.filter((log) => log.data.case === kind).at(-1)?.data;

  return data?.value as Extract<LogData, { case: Case }>["value"] | undefined;
}

/** Only the latest of these matters, so a new one replaces the one before. */
const replaced = new Set<LogData["case"] | undefined>([
  "audioPlace",
  "bookPlace",
  "draft",
]);

/** Adds logs to an attempt. A finished one stays as it is, whatever a view still saves as it closes. */
export function addLogs(attempt: Attempt, logs: NewLog[]) {
  for (const log of logs) {
    if (isFinished(attempt)) return;
    const added = create(LogSchema, { ...log, timestamp: timestampNow() });

    if (replaced.has(added.data.case))
      attempt.logs = attempt.logs.filter(
        ({ data }) => data.case !== added.data.case,
      );
    attempt.logs.push(added);
  }
}

/** The item a log is about, for exercises made of items. */
export const itemOf = ({ data }: Log) =>
  data.case === "typed" || data.case === "chosen" || data.case === "recalled"
    ? data.value.itemId
    : undefined;

/** What the learner wrote or chose. */
export const answerOf = ({ data }: Log) =>
  data.case === "typed"
    ? data.value.text
    : data.case === "chosen"
      ? data.value.option
      : "";

/** How often the learner was right, was wrong and passed. */
export type Counts = { correct: number; mistakes: number; passes: number };

/** The results in some logs, of all items or of one. */
export function countResults(logs: Log[], id?: string): Counts {
  const count = (result: Result) =>
    logs.filter((log) => {
      const item = itemOf(log);

      return log.result === result && item && (!id || item === id);
    }).length;

  return {
    correct: count(Result.SUCCESS),
    mistakes: count(Result.FAIL),
    passes: count(Result.MISSED),
  };
}
