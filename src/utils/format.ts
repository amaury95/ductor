/** Enough to compare by eye; a huge output would slow the page down. */
const MAX_SHOWN = 2000;

export const shorten = (text: string) =>
  text.length > MAX_SHOWN ? `${text.slice(0, MAX_SHOWN)}\n…` : text;

export const formatMemory = (kb: number) =>
  kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1)} MB`;
