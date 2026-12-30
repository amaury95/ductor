import type { Components } from "react-markdown";
import type { ExerciseProps } from "@/content/types";
import type { Explanation } from "@/gen/exercises/study/v1/explanation_pb";

import { ArrowRotateLeft, Check, CircleCheckFill } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import { create } from "@bufbuild/protobuf";
import { timestampDate, timestampNow } from "@bufbuild/protobuf/wkt";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { appendLog, logEntry } from "./log";
import { useProgress } from "./useProgress";

import { ExplanationProgressSchema } from "@/gen/exercises/study/v1/explanation_progress_pb";
import {
  LogEntrySchema,
  LogOutcome,
} from "@/gen/exercises/progress/v1/progress_pb";
import LoadingBody from "@/components/LoadingBody";
import CopyLog from "@/components/practice/CopyLog";
import NextButton from "@/components/practice/NextButton";

const readDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

/** Markdown elements in the app's type styles; `code` is a word in the language, not code. */
export function markdownComponents(language: string): Components {
  return {
    h1: ({ children }) => (
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-6 text-xl font-semibold tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="mt-3 font-semibold">{children}</h3>,
    p: ({ children }) => <p className="leading-relaxed">{children}</p>,
    ul: ({ children }) => (
      <ul className="flex list-disc flex-col gap-1.5 pl-5 leading-relaxed marker:text-muted">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="flex list-decimal flex-col gap-1.5 pl-5 leading-relaxed marker:text-muted">
        {children}
      </ol>
    ),
    a: ({ children, href }) => (
      <a
        className="text-link underline underline-offset-2"
        href={href}
        rel="noreferrer"
        target="_blank"
      >
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className="flex flex-col gap-2 rounded-r-2xl border-l-3 border-accent bg-surface-secondary py-3 pr-4 pl-4">
        {children}
      </blockquote>
    ),
    code: ({ children }) => (
      <span className="font-word text-[1.05em] font-medium" lang={language}>
        {children}
      </span>
    ),
    hr: () => <hr className="my-2 border-separator" />,
    table: ({ children }) => (
      <div className="overflow-x-auto rounded-2xl border border-separator">
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-surface-secondary text-xs font-semibold tracking-wide text-muted uppercase">
        {children}
      </thead>
    ),
    th: ({ children }) => <th className="px-4 py-2.5">{children}</th>,
    td: ({ children }) => (
      <td className="border-t border-separator px-4 py-2.5">{children}</td>
    ),
  };
}

/** Theory to read: a Markdown lesson, with "Mark as read" at the end to track it. */
export default function ExplanationExercise({
  content,
}: ExerciseProps<Explanation>) {
  const progress = useProgress(ExplanationProgressSchema);
  const readAt = progress.value.readAt;
  const log = progress.value.log;

  const markRead = (read: boolean) =>
    progress.update((current) => {
      current.readAt = read ? timestampNow() : undefined;
      current.log = appendLog(
        current.log,
        logEntry(read ? LogOutcome.READ : LogOutcome.UNREAD),
      );
    });

  if (progress.status === "loading") return <LoadingBody />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 pt-2 pb-12 sm:px-8 md:pt-6">
        <article className="flex flex-col gap-4 text-[1.0625rem]">
          <Markdown
            components={markdownComponents(content.language)}
            remarkPlugins={[remarkGfm]}
          >
            {content.markdown}
          </Markdown>
        </article>

        <section
          aria-live="polite"
          className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-surface-secondary px-6 py-5 sm:flex-row sm:items-center"
        >
          {readAt ? (
            <>
              <p className="flex items-center gap-2 font-semibold">
                <CircleCheckFill aria-hidden className="size-5 text-success" />
                Read on {readDate.format(timestampDate(readAt))}
              </p>
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <CopyLog
                  // Lessons read before logging existed still have their date
                  entries={
                    log.length
                      ? log
                      : [
                          create(LogEntrySchema, {
                            at: readAt,
                            outcome: LogOutcome.READ,
                          }),
                        ]
                  }

                  variant="ghost"
                />
                <Button variant="ghost" onPress={() => markRead(false)}>
                  <ArrowRotateLeft />
                  Mark as unread
                </Button>
                <NextButton />
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="font-semibold">Finished this lesson?</p>
                <p className="text-sm text-muted">
                  Mark it as read to keep track of your progress.
                </p>
              </div>
              <Button onPress={() => markRead(true)}>
                <Check />
                Mark as read
              </Button>
            </>
          )}
        </section>

        {progress.status === "error" && (
          <p className="rounded-xl bg-default px-4 py-3 text-sm" role="alert">
            Progress could not be loaded, so marking this lesson may not be
            saved.
          </p>
        )}
      </div>
    </Layout.Body>
  );
}
