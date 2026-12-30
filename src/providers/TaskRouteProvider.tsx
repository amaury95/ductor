import { createContext, useContext, PropsWithChildren } from "react";

const TaskRouteContext = createContext<string>("");

/** The route of the exercise being shown. The address doesn't have it on the home page. */
export const useTaskRoute = () => useContext(TaskRouteContext);

export function TaskRouteProvider({
  route,
  children,
}: PropsWithChildren<{
  route: string;
}>) {
  return (
    <TaskRouteContext.Provider value={route}>
      {children}
    </TaskRouteContext.Provider>
  );
}
