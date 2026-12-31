import type { File } from "@amauryuh/data";
import type { ExerciseProps } from "@/content/types";
import type { Book } from "@/gen/exercises/study/v1/book_pb";

import { useState } from "react";
import { BookOpen, TrashBin } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { useDownload } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";

import LoadingBody from "@/components/LoadingBody";
import BookReader from "@/components/media/BookReader";
import DownloadCard from "@/components/media/DownloadCard";
import { practiceCard } from "@/components/practice/practiceCard";
import { useProgress } from "@/hooks/useProgress";
import { latest } from "@/utils/progress";
import { mediaUrl } from "@/utils/urls";

/** Download a book (EPUB), then read it page by page. The place is saved on every turn. */
export default function BookExercise({ content }: ExerciseProps<Book>) {
  const { attempts, add } = useProgress();
  // Opening the book again goes on where the learner stopped, also in an earlier attempt
  const place = latest(
    attempts.flatMap((attempt) => attempt.logs),
    "bookPlace",
  );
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

  if (!file.checked) return <LoadingBody />;

  if (blob && !failed)
    return (
      <BookReader
        blob={blob}
        language={content.language}
        saved={place}
        onFail={() => setFailed(true)}
        onPlace={(value) => add({ data: { case: "bookPlace", value } })}
        onRemove={remove}
      />
    );

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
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
            action="read"
            file={file}
            icon={BookOpen}
            name="book"
            onDownload={() => {
              setRemoved(false);
              file.download();
            }}
          />
        )}
        {place && (
          <p className="px-1 text-sm text-muted">
            You stopped at page {place.page} of {place.pages}
            {place.chapter && ` · ${place.chapter}`}.
          </p>
        )}
      </div>
    </Layout.Body>
  );
}
