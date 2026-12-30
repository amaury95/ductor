import { createContext, useContext, PropsWithChildren } from "react";

const NextLinkContext = createContext<string | null>(null);

export const useNextLink = () => useContext(NextLinkContext);

export function NextLinkProvider({
  next,
  children,
}: PropsWithChildren<{
  next: string | null;
}>) {
  return (
    <NextLinkContext.Provider value={next}>{children}</NextLinkContext.Provider>
  );
}
