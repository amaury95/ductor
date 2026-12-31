// The courses of the app. Each has a file in courses/ with its levels, topics and exercises.
// The exercises themselves are in content/{route}.json, and are kept offline once opened.
import de from "./courses/de.ts";
import deExtra from "./courses/de-extra.ts";
import da from "./courses/da.ts";
import el from "./courses/el.ts";
import social from "./courses/social.ts";
import math from "./courses/math.ts";
import test from "./courses/test.ts";
import coding from "./courses/coding.ts";

export type Exercise = {
  title: string;
  /** Where its content lives: public/content/{route}.json, shown at /task/{route}. */
  route: string;
  /**
   * When it was added, or last chosen as the one to do now. An ISO 8601 date-time with a time
   * zone, e.g. "2026-12-27T23:53:34Z". The latest date says which course the home page opens.
   */
  date: string;
};

export type Topic = {
  id: string;
  title: string;
  exercises: Exercise[];
};

export type Level = {
  id: string;
  /** Optional short navigation label when the stable ID is more descriptive. */
  code?: string;
  title: string;
  topics: Topic[];
};

export const languages = [
  { id: "de", name: "Deutsch" },
  { id: "de-extra", name: "Deutsch Extra" },
  // { id: "da", name: "Dansk" },
  // { id: "el", name: "Ελληνικά" },
  // { id: "social", name: "Social skills" },
  // { id: "math", name: "Mathematics" },
  { id: "coding", name: "Competitive programming" },
  // { id: "test", name: "Test" },
];

/** The levels of each course, from its file in courses/. */
export const courses: Record<string, Level[]> = {
  de,
  "de-extra": deExtra,
  da,
  el,
  social,
  math,
  test,
  coding,
};
