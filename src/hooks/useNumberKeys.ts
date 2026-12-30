import { useEffect } from "react";

/** Calls `onPick` with the option at the pressed number key, 1 to 9, while `enabled`. */
export function useNumberKeys<T>(
  options: T[],
  enabled: boolean,
  onPick: (option: T) => void,
) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const option = options[Number(event.key) - 1];

      if (option === undefined) return;
      event.preventDefault();
      onPick(option);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  });
}
