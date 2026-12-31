import { findExercise } from "@/utils/course";

/**
 * The one open branch of the sidebar, as ids from the root: [language, level, topic].
 * An item is open when its own path is a prefix of it. Kept in memory only, so a reload
 * starts empty with everything folded.
 */
export type NavPath = readonly string[];

export function isOpen(path: NavPath, item: NavPath) {
  return item.length <= path.length && item.every((id, i) => path[i] === id);
}

/** An item's key, for the disclosure group that holds it. */
export function navKey(item: NavPath) {
  return item.join("/");
}

/** The keys of every item on the path: the expanded keys of the disclosure group around them. */
export function openKeys(path: NavPath) {
  return path.map((_, i) => navKey(path.slice(0, i + 1)));
}

/** The branch holding the page at `pathname`: an exercise's topic, or nothing elsewhere. */
export function pagePath(pathname: string): NavPath {
  if (!pathname.startsWith("/task/")) return [];
  const found = findExercise(pathname.slice("/task/".length));

  return found ? [found.language, found.level.id, found.topic.id] : [];
}
