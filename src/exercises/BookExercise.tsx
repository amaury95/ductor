import type { File } from "@amauryuh/data";
import type { ExerciseProps } from "@/content/types";
import type { Book } from "@/gen/exercises/study/v1/book_pb";
import type { FoliateLocation, FoliateTocItem, View } from "foliate-js/view.js";
import type { Timestamp } from "@bufbuild/protobuf/wkt";
import type { BookProgress } from "@/gen/exercises/study/v1/book_progress_pb";
import type { LogEntry } from "@/gen/exercises/progress/v1/progress_pb";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  TrashBin,
} from "@gravity-ui/icons";
import {
  AlertDialog,
  Button,
  Label,
  ListBox,
  ProgressBar,
  Select,
  Slider,
} from "@heroui/react";
import { timestampDate, timestampNow } from "@bufbuild/protobuf/wkt";
import { useDownload } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";

import { appendLog, logEntry } from "./log";
import { useProgress } from "./useProgress";

import { BookProgressSchema } from "@/gen/exercises/study/v1/book_progress_pb";
import { LogOutcome } from "@/gen/exercises/progress/v1/progress_pb";
import LoadingBody from "@/components/LoadingBody";
import CopyLog from "@/components/practice/CopyLog";
import { practiceCard } from "@/components/practice/practiceCard";
import { mediaUrl } from "@/content/storage";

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

/** The place as the log and the tutor read it. */
export function describePlace(page: number, pages: number, chapter?: string) {
  return `page ${page} of ${pages}${chapter ? ` · ${chapter}` : ""}`;
}

const day = (at?: Timestamp) => at && timestampDate(at).toDateString();

/**
 * The log with the new place. A day's reading is one entry, which each page turn moves on,
 * so the log shows how far the learner got per day and not every page.
 */
export function logPlace(saved: LogEntry[], entry: LogEntry) {
  const log = [...saved];
  const last = log[log.length - 1];

  if (last?.outcome === LogOutcome.REACHED && day(last.at) === day(entry.at))
    log.pop();

  return appendLog(log, entry);
}

/** Before the file is on the device: downloading it opens the reader. */
function DownloadCard({
  file,
  onDownload,
}: {
  file: ReturnType<typeof useDownload<File>>;
  onDownload: () => void;
}) {
  return (
    <section className={practiceCard({ class: "flex flex-col gap-5" })}>
      <div className="flex items-start gap-3">
        <BookOpen aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
        <div>
          <h2 className="font-semibold">Download the book</h2>
          <p className="text-sm text-muted">
            It stays on this device, so you can read offline.
          </p>
        </div>
      </div>
      {file.downloading ? (
        <ProgressBar
          aria-label="Downloading the book"
          isIndeterminate={file.progress === undefined}
          maxValue={1}
          size="sm"
          value={file.progress ?? 0}
        >
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
        </ProgressBar>
      ) : (
        <Button className="self-start" onPress={onDownload}>
          <ArrowDownToLine />
          {file.error ? "Try again" : "Download"}
        </Button>
      )}
      {Boolean(file.error) && (
        <p className="text-sm text-danger" role="alert">
          The book couldn’t be downloaded. Check your connection.
        </p>
      )}
    </section>
  );
}

function DeleteBook({ onRemove }: { onRemove: () => void }) {
  return (
    <AlertDialog>
      <Button
        isIconOnly
        aria-label="Delete book from this device"
        className="shrink-0 text-muted"
        size="sm"
        variant="ghost"
      >
        <TrashBin />
      </Button>
      <AlertDialog.Backdrop>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-100">
            <AlertDialog.Header>
              <AlertDialog.Heading>Delete this book?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                It will be removed from this device, and you’ll need to download
                it again to read. Your page is kept.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancel
              </Button>
              <Button slot="close" variant="danger" onPress={onRemove}>
                Delete
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}

/** The contents as a menu that jumps to a chapter and shows the one being read. */
function ChapterSelect({
  chapters,
  current,
  onOpen,
}: {
  chapters: ReturnType<typeof flattenToc>;
  current?: string;
  onOpen: (href: string) => void;
}) {
  const selected = chapters.findIndex((chapter) => chapter.href === current);

  return (
    <Select
      className="min-w-0 flex-1"
      placeholder="Contents"
      value={selected < 0 ? null : String(selected)}
      onChange={(key) => {
        const chapter = chapters[Number(key)];

        if (typeof key === "string" && chapter) onOpen(chapter.href);
      }}
    >
      <Label className="sr-only">Chapter</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {chapters.map((chapter, i) => (
            <ListBox.Item key={i} id={String(i)} textValue={chapter.label}>
              <span style={{ paddingLeft: `${chapter.depth}rem` }}>
                {chapter.label}
              </span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

const fonts =
  "https://fonts.googleapis.com/css2?family=Commissioner:wght@400..700&family=Literata:opsz,wght@7..72,400..700&display=swap";

/**
 * The app's look inside the book's pages, which are separate documents: its colours for the
 * current theme, the interface font, and the word font for text in the language being learned.
 */
function bookStyles(language: string) {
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

const turnKeys: Record<string, "goLeft" | "goRight"> = {
  ArrowLeft: "goLeft",
  ArrowRight: "goRight",
  PageUp: "goLeft",
  PageDown: "goRight",
};

/** The book in a foliate-js view, with the app's own controls around it. */
function Reader({
  blob,
  language,
  saved,
  log,
  onPlace,
  onRemove,
  onFail,
}: {
  blob: Blob;
  language: string;
  saved: BookProgress;
  log: LogEntry[];
  onPlace: (place: {
    cfi: string;
    page: number;
    pages: number;
    chapter?: string;
  }) => void;
  onRemove: () => void;
  onFail: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(undefined);
  const [chapters, setChapters] = useState<ReturnType<typeof flattenToc>>([]);
  const [place, setPlace] = useState<FoliateLocation>();
  // The fraction while the thumb is dragged, so the book only moves on release
  const [dragged, setDragged] = useState<number>();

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
        if (!placed || !location.cfi || location.cfi === saved.cfi) return;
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

      if (saved.cfi) await view.init({ lastLocation: saved.cfi });
      // A place saved without a CFI: open the page it names
      else if (saved.page && saved.pages && saved.page > 1)
        await view.goToFraction((saved.page - 1) / saved.pages);
      else await view.init({});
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

  const { page, pages } = place ? pageOf(place) : { page: 1, pages: 1 };
  const fraction = dragged ?? place?.fraction ?? 0;
  const ready = Boolean(place);

  return (
    <>
      <Layout.Body className="flex-col">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-2 sm:px-8 md:pt-4">
          <div className="flex items-center gap-2">
            {chapters.length > 0 && (
              <ChapterSelect
                chapters={chapters}
                current={place?.tocItem?.href}
                onOpen={(href) => void viewRef.current?.goTo(href)}
              />
            )}
            <span className="ml-auto" />
            <CopyLog entries={log} variant="ghost" />
            <DeleteBook onRemove={onRemove} />
          </div>

          {/* The view fills this box and cuts the text into screens of its size */}
          <div
            ref={host}
            aria-label={`Book, page ${page} of ${pages}`}
            className="h-[calc(100dvh-13.5rem)] min-h-80 overflow-hidden rounded-3xl border border-separator bg-surface"
            role="document"
          />
        </div>
      </Layout.Body>

      <Layout.Footer>
        <div className="mx-auto flex w-full max-w-2xl items-center gap-3 rounded-2xl bg-background/80 p-2 backdrop-blur-md">
          <Button
            isIconOnly
            aria-label="Previous page"
            isDisabled={!ready}
            variant="secondary"
            onPress={() => void viewRef.current?.goLeft()}
          >
            <ChevronLeft />
          </Button>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Slider
              aria-label="Position in the book"
              className="w-full"
              isDisabled={!ready}
              maxValue={1}
              minValue={0}
              step={0.001}
              value={fraction}
              onChange={(value) => setDragged(value as number)}
              onChangeEnd={(value) => {
                setDragged(undefined);
                void viewRef.current?.goToFraction(value as number);
              }}
            >
              <Slider.Track>
                <Slider.Fill />
                <Slider.Thumb />
              </Slider.Track>
            </Slider>
            <span
              aria-live="polite"
              className="text-center text-xs text-muted tabular-nums"
            >
              {dragged === undefined
                ? `Page ${page} of ${pages}`
                : `${Math.round(dragged * 100)}%`}
            </span>
          </div>
          <Button
            isDisabled={!ready}
            onPress={() => void viewRef.current?.goRight()}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </Layout.Footer>
    </>
  );
}

/** Download a book (EPUB), then read it page by page. The place is saved on every turn. */
export default function BookExercise({ content }: ExerciseProps<Book>) {
  const progress = useProgress(BookProgressSchema);
  const file = useDownload<File>(mediaUrl(content.book));
  // The store keeps a removed file in memory, so its data doesn't go away by itself
  const [removed, setRemoved] = useState(false);
  const blob = removed ? undefined : file.data?.blob;
  const [failed, setFailed] = useState(false);

  const remove = () => {
    setRemoved(true);
    setFailed(false);
    file.remove();
  };

  if (progress.status === "loading" || !file.checked) return <LoadingBody />;

  if (blob && !failed)
    return (
      <Reader
        blob={blob}

        language={content.language}
        log={progress.value.log}
        saved={progress.value}
        onFail={() => setFailed(true)}
        onPlace={({ cfi, page, pages, chapter }) =>
          progress.update((current) => {
            // A day's log line moves only when the page does, not on every screen
            if (current.page !== page || current.pages !== pages)
              current.log = logPlace(
                current.log,
                logEntry(
                  LogOutcome.REACHED,
                  describePlace(page, pages, chapter),
                ),
              );
            current.cfi = cfi;
            current.page = page;
            current.pages = pages;
            current.chapter = chapter;
            current.readAt = timestampNow();
          })
        }
        onRemove={remove}
      />
    );

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        {progress.status === "error" && (
          <p className="rounded-xl bg-default px-4 py-3 text-sm" role="alert">
            Progress could not be loaded, so your page may not be saved.
          </p>
        )}
        {content.intro && (
          <p className="px-1 text-sm text-muted">{content.intro}</p>
        )}
        {failed ? (
          <section className={practiceCard({ class: "flex flex-col gap-4" })}>
            <p className="text-danger" role="alert">
              This book can’t be opened. Delete it and download it again.
            </p>
            <Button className="self-start" variant="secondary" onPress={remove}>
              <TrashBin />
              Delete
            </Button>
          </section>
        ) : (
          <DownloadCard
            file={file}
            onDownload={() => {
              setRemoved(false);
              file.download();
            }}
          />
        )}
        {typeof progress.value.page === "number" && (
          <p className="px-1 text-sm text-muted">
            You stopped at{" "}
            {describePlace(
              progress.value.page,
              progress.value.pages ?? progress.value.page,
              progress.value.chapter,
            )}
            .
          </p>
        )}
      </div>
    </Layout.Body>
  );
}
