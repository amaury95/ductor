import type { PracticeLabels } from "./labels";
import type { DescribeItem } from "@/exercises/log";
import type { LogEntry } from "@/gen/exercises/progress/v1/progress_pb";
import type { PracticeCounts } from "@/exercises/practice";

import { Check, Copy, Xmark } from "@gravity-ui/icons";
import { useStoredValue } from "@amauryuh/data";
import { Button } from "@heroui/react";
import { useEffect, useRef, useState } from "react";

import { en } from "./labels";

import { findExercise } from "@/data/course";
import { formatLog } from "@/exercises/log";
import { useTaskRoute } from "@/providers/TaskRouteProvider";

export type ExerciseLog = {
  entries: LogEntry[];
  describe?: DescribeItem;
  context?: string;
};

/** How long the button shows the result before it goes back to its label. */
const RESULT_MS = 2000;

/** Copies the exercise's log as text, to paste to a tutor. */
export default function CopyLog({
  labels = en,
  variant = "secondary",
  record,
  entries,
  describe,
  context,
}: ExerciseLog & {
  labels?: PracticeLabels;
  variant?: "secondary" | "ghost";
  record?: PracticeCounts;
}) {
  const route = useTaskRoute();
  // The exercise's ID stands in for its title if it's no longer in the course
  const { storeKey } = useStoredValue();
  const [result, setResult] = useState<"copied" | "failed">();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (next: "copied" | "failed") => {
    setResult(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(undefined), RESULT_MS);
  };

  const copy = async () => {
    const found = findExercise(route);

    try {
      await navigator.clipboard.writeText(
        formatLog({
          title: found?.exercise.title ?? storeKey,
          course:
            found &&
            `${found.level.code ?? found.level.id.toUpperCase()} ${found.level.title}, ${found.topic.title}`,
          context,
          entries,
          describe,
          record,
        }),
      );
      show("copied");
    } catch {
      // The browser refused, or there's no clipboard outside HTTPS
      show("failed");
    }
  };

  return (
    <Button variant={variant} onPress={() => void copy()}>
      {result === "copied" ? <Check /> : result ? <Xmark /> : <Copy />}
      <span aria-live="polite">
        {result === "copied"
          ? labels.logCopied
          : result
            ? labels.copyFailed
            : labels.copyLog}
      </span>
    </Button>
  );
}
