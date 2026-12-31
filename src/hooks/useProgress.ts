import type { JsonValue } from "@bufbuild/protobuf";
import type { Attempt } from "@/gen/exercises/progress/v1/progress_pb";

import { toJson } from "@bufbuild/protobuf";
import { useStorage } from "@amauryuh/data";
import { useMemo } from "react";

import {
  addLogs,
  isFinished,
  newAttempt,
  readProgress,
  type NewLog,
} from "@/utils/progress";
import { ProgressSchema } from "@/gen/exercises/progress/v1/progress_pb";

/** The learner's progress on the open exercise, whatever its type, and the means to add to it. */
export function useProgress() {
  const { value, set } = useStorage<JsonValue>();
  const { attempts } = useMemo(() => readProgress(value), [value]);
  const attempt = attempts[attempts.length - 1];

  const change = (edit: (attempts: Attempt[]) => void) =>
    set((current) => {
      const progress = readProgress(current);

      edit(progress.attempts);

      return toJson(ProgressSchema, progress);
    });
  const add = (...logs: NewLog[]) =>
    change((all) => addLogs(all[all.length - 1], logs));

  return {
    /** Every attempt, oldest first. */
    attempts,
    /** What the learner did in the last attempt, which says what the view shows. */
    logs: attempt.logs,
    /** Whether the last attempt is over, so the summary shows. */
    finished: isFinished(attempt),
    /** Adds to the last attempt. */
    add,
    /** Ends the last attempt, which opens the summary. */
    finish: () => add({ data: { case: "finished", value: {} } }),
    /** Starts a new attempt, which opens the exercise again. */
    retry: () => change((all) => all.push(newAttempt())),
  };
}
