import { decryptContent, indexedDBBackend } from "@amauryuh/data";

import { contentUrl } from "@/utils/urls";
import { courses } from "@/data/course";

/*
 * public/content is encrypted by `make encrypt`. The password becomes a key the browser can use
 * but not hand back, kept on this device: the password itself is never stored.
 */

/** A database of its own: it's neither a download nor progress. */
const keyBackend = indexedDBBackend("keys");
const keyName = "content";

// These must match `toolbox encrypt recursive`, or the key won't open the files
const salt = "toolbox encrypt recursive ADE1";
const iterations = 600_000;

const encoder = new TextEncoder();

async function deriveKey(password: string) {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(salt),
      iterations,
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
}

/** The key saved on this device. Without storage, the password is asked for on each visit. */
export async function storedKey() {
  try {
    return (await keyBackend.get(keyName)) as CryptoKey | undefined;
  } catch {
    return undefined;
  }
}

/** Saves the key only if it opens a real file, so a typo can't be kept forever. */
export async function unlockContent(
  password: string,
): Promise<{ key: CryptoKey } | { error: string }> {
  if (!globalThis.crypto?.subtle)
    return { error: "Opening courses needs a secure (HTTPS) connection." };

  const from = contentUrl(courses.de[0].topics[0].exercises[0].route);
  let file: ArrayBuffer;

  try {
    const response = await fetch(from);

    if (!response.ok) throw new Error(`${response.status}: ${from}`);
    file = await response.arrayBuffer();
  } catch {
    return {
      error:
        "Couldn’t check the password. Check your connection and try again.",
    };
  }

  const key = await deriveKey(password);

  try {
    await decryptContent(file, key, from);
  } catch {
    return { error: "That password isn’t right." };
  }

  try {
    await keyBackend.set(keyName, key);
  } catch {
    // Still usable for this visit
  }

  return { key };
}
