import type { NavPath } from "@/utils/navPath";

import { useSyncExternalStore } from "react";

import { isOpen } from "@/utils/navPath";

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

/** Opening an item closes every other branch; closing it also closes what's inside it. */
export function setOpen(item: NavPath, open: boolean) {
  if (open) setNavPath(item);
  else if (isOpen(navPath, item)) setNavPath(item.slice(0, -1));
}
