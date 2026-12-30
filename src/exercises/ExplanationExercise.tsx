import type { Components } from "react-markdown";
import type { ExerciseProps } from "@/content/types";
import type { Explanation } from "@/gen/exercises/study/v1/explanation_pb";

import { Check } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useProgress } from "./useProgress";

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
  const { finish } = useProgress();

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

        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-surface-secondary px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold">Finished this lesson?</p>
            <p className="text-sm text-muted">
              Mark it as read to keep track of your progress.
            </p>
          </div>
          <Button onPress={finish}>
            <Check />
            Mark as read
          </Button>
        </section>
      </div>
    </Layout.Body>
  );
}
