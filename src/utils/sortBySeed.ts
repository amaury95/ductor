import murmurhash from "murmurhash";

/** The list in a random order: always the same order for the same seed and keys. */
export function sortBySeed<T>(
  list: T[],
  seed: number,
  key: (item: T) => string,
): T[] {
  const place = (item: T) => murmurhash.v3(`${key(item)}_${seed}`);

  return [...list].sort((a, b) => place(a) - place(b));
}
