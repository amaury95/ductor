import { createContext, useContext } from "react";

/** The route of the exercise being shown. The address doesn't have it on the home page. */
export const TaskRouteContext = createContext("");

export const useTaskRoute = () => useContext(TaskRouteContext);
