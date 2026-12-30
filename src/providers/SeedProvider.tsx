import { createContext, useContext, useState, PropsWithChildren } from "react";

const SeedContext = createContext<number>(0);

/** The open exercise's seed, for anything random that must not change while it's shown. */
export const useSeed = () => useContext(SeedContext);

/** Gives the exercise inside one random seed, which stays the same until it's closed. */
export function SeedProvider({ children }: PropsWithChildren) {
  // State rather than useMemo, which React may work out again
  const [seed] = useState(() => Math.random());

  return <SeedContext.Provider value={seed}>{children}</SeedContext.Provider>;
}
