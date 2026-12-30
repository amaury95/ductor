import type { DescMessage, MessageShape } from "@bufbuild/protobuf";

import { toJson } from "@bufbuild/protobuf";
import { useStoredValue } from "@amauryuh/data";
import { useMemo } from "react";

import { readProgress } from "./savedProgress";

/**
 * The learner's progress on the assignment being shown, as its Protobuf message. `Assignment`
 * provides where it's saved, so a view names only the message.
 */
export function useProgress<Desc extends DescMessage>(schema: Desc) {
  const stored = useStoredValue<unknown>();
  const value = useMemo(
    () => readProgress(schema, stored.value),
    [schema, stored.value],
  );

  return {
    status: stored.status,
    /** The assignment's ID. */
    storeKey: stored.storeKey,
    /** Empty while nothing is saved. */
    value,
    /** Changes the latest progress, a fresh copy that `change` may edit, and saves it. */
    update: (change: (progress: MessageShape<Desc>) => void) =>
      stored.set((current: unknown) => {
        const progress = readProgress(schema, current);

        change(progress);

        return toJson(schema, progress);
      }),
  };
}
