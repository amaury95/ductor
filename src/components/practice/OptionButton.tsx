import type { ReactNode } from "react";

import { Button } from "@heroui/react";

/** An option to choose, with its number key on larger screens. */
export default function OptionButton({
  number,
  isSelected,
  language,
  onPress,
  children,
}: {
  /** Its number key. Options after the ninth have none. */
  number: number;
  /** Leave out where a choice can't be changed. */
  isSelected?: boolean;
  language: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      aria-pressed={isSelected}
      className="h-auto min-h-11 w-full justify-start rounded-xl py-2 text-left font-word whitespace-normal text-foreground aria-pressed:bg-accent-soft aria-pressed:text-accent-soft-foreground"
      lang={language}
      variant="secondary"
      onPress={onPress}
    >
      {number <= 9 && (
        <span
          aria-hidden
          className="hidden size-5 shrink-0 items-center justify-center rounded-md bg-surface font-sans text-xs text-muted ring-1 ring-separator sm:flex"
        >
          {number}
        </span>
      )}
      {children}
    </Button>
  );
}
