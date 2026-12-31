import type { FoliateLocation, View } from "foliate-js/view.js";
import type { BookPlace } from "@/gen/exercises/study/v1/logs_pb";

import { useEffect, useRef, useState } from "react";

import { bookStyles, flattenToc, pageOf } from "@/utils/book";

const turnKeys: Record<string, "goLeft" | "goRight"> = {
  ArrowLeft: "goLeft",
  ArrowRight: "goRight",
  PageUp: "goLeft",
  PageDown: "goRight",
};

/** Shows a book (EPUB) inside the `host` element: opens it at the saved place and reports each new one. */
export function useBookReader({
  blob,
  language,
  saved,
  onPlace,
  onFail,
}: {
  blob: Blob;
  language: string;
  saved?: BookPlace;
  onPlace: (place: {
    cfi: string;
    page: number;
    pages: number;
    chapter?: string;
  }) => void;
  onFail: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(undefined);
  const [chapters, setChapters] = useState<ReturnType<typeof flattenToc>>([]);
  const [place, setPlace] = useState<FoliateLocation>();

  // The latest values, for listeners that are attached once
  const latest = useRef({ saved, onPlace, onFail });

  latest.current = { saved, onPlace, onFail };

  useEffect(() => {
    let left = false;
    let view: View | undefined;
    // Whether the book has been put at its starting place
    let placed = false;
    const restyle = () => view?.renderer?.setStyles?.(bookStyles(language));
    // The theme is a class on <html>; the pages need its colours handed over again
    const theme = new MutationObserver(restyle);

    const onKey = (event: KeyboardEvent) => {
      // Keys work unless a control has focus, which handles them itself
      const inPage = event.target === document.body;
      const inBook = (event.target as Node | null)?.ownerDocument !== document;

      if (!inPage && !inBook) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const turn = turnKeys[event.key];

      if (turn) {
        event.preventDefault();
        // Only once the book is open: before that there is nothing to turn
        void viewRef.current?.[turn]();
      }
    };

    (async () => {
      await import("foliate-js/view.js");
      if (left || !host.current) return;

      view = document.createElement("foliate-view") as View;
      view.style.cssText = "display:block;width:100%;height:100%";
      view.addEventListener("relocate", (event) => {
        const location = (event as CustomEvent<FoliateLocation>).detail;
        const { saved } = latest.current;

        setPlace(location);
        // Opening the book isn't reading it: only a place reached afterwards is saved
        if (!placed || !location.cfi || location.cfi === saved?.cfi) return;
        latest.current.onPlace({
          cfi: location.cfi,
          ...pageOf(location),
          chapter: location.tocItem?.label?.trim() || undefined,
        });
      });
      // Each chapter is a document of its own, which gets the keys while it has focus
      view.addEventListener("load", (event) =>
        (event as CustomEvent<{ doc: Document }>).detail.doc.addEventListener(
          "keydown",
          onKey,
        ),
      );
      host.current.append(view);

      // foliate-js tells formats apart by file name, which a plain Blob doesn't have
      await view.open(
        new File([blob], "book.epub", { type: "application/epub+zip" }),
      );
      if (left) return;

      view.renderer?.setAttribute("flow", "paginated");
      view.renderer?.setAttribute("animated", "");
      view.renderer?.setAttribute("margin", "28px");
      view.renderer?.setAttribute("gap", "6%");
      view.renderer?.setAttribute("max-inline-size", "680px");
      view.renderer?.setAttribute("max-column-count", "1");
      restyle();
      theme.observe(document.documentElement, { attributeFilter: ["class"] });
      viewRef.current = view;
      setChapters(flattenToc(view.book?.toc));

      const { saved } = latest.current;

      await view.init(saved ? { lastLocation: saved.cfi } : {});
      placed = true;
    })().catch(() => !left && latest.current.onFail());

    window.addEventListener("keydown", onKey);

    return () => {
      left = true;
      theme.disconnect();
      window.removeEventListener("keydown", onKey);
      viewRef.current = undefined;
      try {
        view?.close();
      } catch {
        // Closed before a chapter was shown
      }
      view?.remove();
    };
  }, [blob, language]);

  return { host, view: viewRef, chapters, place };
}
