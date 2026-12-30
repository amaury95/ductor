import { createContext, useContext, useState, type ReactNode } from "react";

const SeedContext = createContext<number | undefined>(undefined);

/** Gives the exercise inside one random seed, which stays the same until it's closed. */
export function SeedProvider({ children }: { children: ReactNode }) {
  // State rather than useMemo, which React may work out again
  const [seed] = useState(() => Math.random());

  return <SeedContext value={seed}>{children}</SeedContext>;
}

/** The open exercise's seed, for anything random that must not change while it's shown. */
export function useSeed() {
  const seed = useContext(SeedContext);

  if (seed === undefined) throw new Error("useSeed needs a <SeedProvider>");

  return seed;
}
