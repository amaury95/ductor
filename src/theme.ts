import { useEffect, useState, useSyncExternalStore } from "react";

/** "system" follows the device; the choice is saved per device. index.html applies it before first paint. */
export type Theme = "system" | "light" | "dark";

const storageKey = "theme";
const systemDark = matchMedia("(prefers-color-scheme: dark)");

function readTheme(): Theme {
  try {
    const theme = localStorage.getItem(storageKey);

    return theme === "light" || theme === "dark" ? theme : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);

  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;

    // Follow the device switching between light and dark
    const onChange = () => applyTheme("system");

    systemDark.addEventListener("change", onChange);

    return () => systemDark.removeEventListener("change", onChange);
  }, [theme]);

  const choose = (next: Theme) => {
    try {
      if (next === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // Storage blocked: the choice still applies until the page reloads
    }
    setTheme(next);
  };

  return [theme, choose] as const;
}

function watchDark(onChange: () => void) {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, { attributeFilter: ["class"] });

  return () => observer.disconnect();
}

/** Whether the app is dark now, for libraries that need to be told. */
export const useDark = () =>
  useSyncExternalStore(watchDark, () =>
    document.documentElement.classList.contains("dark"),
  );
