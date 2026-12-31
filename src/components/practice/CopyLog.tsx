import { Check, Copy, Xmark } from "@gravity-ui/icons";
import { useStorage } from "@amauryuh/data";
import { Button } from "@heroui/react";
import { useEffect, useRef, useState } from "react";

import { en as labels } from "@/components/practice/labels";

/** How long the button shows the result before it goes back to its label. */
const RESULT_MS = 2000;

/** Logs a tutor doesn't need: right answers, which they can tell from what is missing, and drafts. */
const ignored = ["RESULT_SUCCESS", "RESULT_DRAFT"];

/** What is stored about the exercise, without the ignored logs. */
const forTutor = (progress: unknown) =>
  JSON.stringify(progress, (key, value) =>
    key === "logs"
      ? (value as { result?: string }[]).filter(
          ({ result }) => !result || !ignored.includes(result),
        )
      : value,
  );

/** Copies the log of every attempt, to paste to a tutor. */
export default function CopyLog() {
  const { value } = useStorage<unknown>();
  const [result, setResult] = useState<"copied" | "failed">();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (next: "copied" | "failed") => {
    setResult(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(undefined), RESULT_MS);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(forTutor(value));
      show("copied");
    } catch {
      // The browser refused, or there's no clipboard outside HTTPS
      show("failed");
    }
  };

  return (
    <Button variant="secondary" onPress={() => void copy()}>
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
