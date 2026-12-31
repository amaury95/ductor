import type { RefObject } from "react";
import type { PracticeLabels } from "@/components/practice/labels";

/**
 * Target-language letters for keyboards without them. A letter is typed at the
 * cursor of the answer field, which keeps focus so a phone keyboard stays open.
 */
export default function LetterKeys({
  fieldRef,
  value,
  onChange,
  labels,
  letters,
}: {
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  labels: PracticeLabels;
  letters: string[];
}) {
  const insert = (letter: string) => {
    const field = fieldRef.current;
    const start = field?.selectionStart ?? value.length;
    const end = field?.selectionEnd ?? value.length;

    onChange(value.slice(0, start) + letter + value.slice(end));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + 1, start + 1);
    });
  };

  return (
    <div aria-label={labels.letters} className="flex gap-1.5" role="group">
      {letters.map((letter) => (
        <button
          key={letter}
          aria-label={labels.typeLetter(letter)}
          className="size-10 rounded-xl bg-default font-word text-lg outline-none hover:bg-surface-tertiary focus-visible:ring-2 focus-visible:ring-focus"
          type="button"
          onClick={() => insert(letter)}
          // Keep focus (and the cursor) in the answer field
          onPointerDown={(event) => event.preventDefault()}
        >
          {letter}
        </button>
      ))}
    </div>
  );
}
