import type { FoliateLocation, FoliateTocItem } from "foliate-js/view.js";

/**
 * The reader's place as a page number. Screens differ in how much text they show, so pages
 * are foliate-js "locations", a fixed amount of text each: page 12 is the same place on
 * every device, and one screen can hold less or more than a page.
 */
export function pageOf(location: FoliateLocation) {
  const total = Math.max(location.location?.total ?? 1, 1);
  const current = (location.location?.current ?? 0) + 1;

  return { page: Math.min(Math.max(current, 1), total), pages: total };
}

/** The contents as one list, with the entries inside entries indented. */
export function flattenToc(
  items: FoliateTocItem[] | null | undefined,
  depth = 0,
): { label: string; href: string; depth: number }[] {
  return (items ?? []).flatMap((item) => [
    ...(item.label && item.href
      ? [{ label: item.label.trim(), href: item.href, depth }]
      : []),
    ...flattenToc(item.subitems, depth + 1),
  ]);
}

const fonts =
  "https://fonts.googleapis.com/css2?family=Commissioner:wght@400..700&family=Literata:opsz,wght@7..72,400..700&display=swap";

/**
 * The app's look inside the book's pages, which are separate documents: its colours for the
 * current theme, the interface font, and the word font for text in the language being learned.
 */
export function bookStyles(language: string) {
  const theme = getComputedStyle(document.documentElement);
  const color = (name: string) => theme.getPropertyValue(name).trim();
  const dark = document.documentElement.classList.contains("dark");

  return `
    @import url("${fonts}");
    html {
      color-scheme: ${dark ? "dark" : "light"};
      color: ${color("--foreground")};
      font-size: 17px;
      line-height: 1.6;
    }
    /* Over the book's own choice of font, so every book reads like the app */
    html, body {
      font-family: "Commissioner", ui-sans-serif, system-ui, sans-serif !important;
    }
    body { background: none; }
    a:link, a:visited { color: ${color("--link")}; }
    [lang|="${language}"] {
      font-family: "Literata", ui-serif, Georgia, serif !important;
    }
    p, li { line-height: 1.6; }
    img { max-width: 100%; height: auto; }
  `;
}
