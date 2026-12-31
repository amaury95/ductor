import { indexedDBBackend } from "@amauryuh/data";

/** Downloaded exercise contents, kept offline in IndexedDB. Module level: one instance per app. */
export const contentBackend = indexedDBBackend("exercises");

// Downloads from before every exercise was in the schema's format, which the app can't read any more
globalThis.indexedDB?.deleteDatabase("content");
