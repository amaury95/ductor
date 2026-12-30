import { indexedDBBackend } from "@amauryuh/data";

/** Downloaded exercise contents, kept offline in IndexedDB. Module level: one instance per app. */
export const contentBackend = indexedDBBackend("exercises");

// Downloads from before every exercise was in the schema's format, which the app can't read any more
globalThis.indexedDB?.deleteDatabase("content");

/** The address of an exercise's content; BASE_URL keeps it working under GitHub Pages' /<repo>/. */
export const contentUrl = (route: string) =>
  `${import.meta.env.BASE_URL}content/${route}.json`;

/** The address of a media file under public/content. */
export const mediaUrl = (path: string) =>
  `${import.meta.env.BASE_URL}content/${path}`;
