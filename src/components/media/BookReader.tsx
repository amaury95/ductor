import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { Button, Slider } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import ChapterSelect from "@/components/media/ChapterSelect";
import DeleteButton from "@/components/media/DeleteButton";
import SeeResults from "@/components/practice/SeeResults";
import { useBookReader } from "@/hooks/useBookReader";
import { pageOf } from "@/utils/book";

/** The book in a foliate-js view, with the app's own controls around it. */
export default function BookReader({
  onRemove,
  ...book
}: Parameters<typeof useBookReader>[0] & { onRemove: () => void }) {
  const { host, view, chapters, place } = useBookReader(book);
  // The fraction while the thumb is dragged, so the book only moves on release
  const [dragged, setDragged] = useState<number>();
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
                onOpen={(href) => void view.current?.goTo(href)}
              />
            )}
            <span className="ml-auto" />
            <SeeResults variant="ghost" />
            <DeleteButton action="read" name="book" onDelete={onRemove} />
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
            onPress={() => void view.current?.goLeft()}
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
                void view.current?.goToFraction(value as number);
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
            onPress={() => void view.current?.goRight()}
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </Layout.Footer>
    </>
  );
}
