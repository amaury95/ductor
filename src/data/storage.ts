import { indexedDBBackend } from "@amauryuh/data";

// Module level: one instance per app, or state starts over on every render.

/** Learner data (progress), kept only on this device. Separate from the content cache. */
export const dataBackend = indexedDBBackend("data");

// Earlier versions backed up to Google Drive and connected to AI models: forget the sign-in
// details and API keys they left behind
try {
  for (const key of Object.keys(localStorage))
    if (key === "google-drive" || key.startsWith("llm."))
      localStorage.removeItem(key);
} catch {
  // Storage blocked: nothing was saved
}
