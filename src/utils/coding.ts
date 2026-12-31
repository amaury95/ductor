import type { Attempt } from "../gen/exercises/progress/v1/progress_pb.ts";

// Relative with its extension, so the tests can run this file directly in Node
import { Result } from "../gen/exercises/progress/v1/progress_pb.ts";

import { latest } from "./progress.ts";

/**
 * The code to go on with. An unsolved problem keeps the latest code, also in a new attempt; a solved
 * one starts over, so it has none.
 */
export function savedCode(attempts: Attempt[]) {
  for (const { logs } of [...attempts].reverse()) {
    if (logs.some((log) => log.result === Result.SUBMITTED)) return undefined;
    const saved = latest(logs, "draft") ?? latest(logs, "submission");

    if (saved) return saved.code;
  }
}
