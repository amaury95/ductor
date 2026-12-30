import { useSyncExternalStore } from "react";

import { findExercise } from "@/data/course";

/**
 * The one open branch of the sidebar, as ids from the root: [language, level, topic].
 * An item is open when its own path is a prefix of it. Kept in memory only, so a reload
 * starts empty with everything folded.
 */
export type NavPath = readonly string[];

let navPath: NavPath = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

export function useNavPath(): NavPath {
  return useSyncExternalStore(subscribe, () => navPath);
}

export function setNavPath(path: NavPath) {
  navPath = path;
  listeners.forEach((listener) => listener());
}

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

/** Opening an item closes every other branch; closing it also closes what's inside it. */
export function setOpen(item: NavPath, open: boolean) {
  if (open) setNavPath(item);
  else if (isOpen(navPath, item)) setNavPath(item.slice(0, -1));
}

/** The branch holding the page at `pathname`: an exercise's topic, or nothing elsewhere. */
export function pagePath(pathname: string): NavPath {
  if (!pathname.startsWith("/task/")) return [];
  const found = findExercise(pathname.slice("/task/".length));

  return found ? [found.language, found.level.id, found.topic.id] : [];
}
