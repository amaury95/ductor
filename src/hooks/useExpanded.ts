import { useState } from "react";

const expandedKey = "storage-card-expanded";

/** Collapsed by default; the choice is saved per device, like the theme. */
export function useExpanded() {
  const [expanded, setExpanded] = useState(() => {
    try {
      return localStorage.getItem(expandedKey) === "true";
    } catch {
      return false;
    }
  });

  const choose = (next: boolean) => {
    try {
      if (next) localStorage.setItem(expandedKey, "true");
      else localStorage.removeItem(expandedKey);
    } catch {
      // Storage blocked: the choice still applies until the page reloads
    }
    setExpanded(next);
  };

  return [expanded, choose] as const;
}
