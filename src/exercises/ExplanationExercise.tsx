import type { ExerciseProps } from "@/content/types";
import type { Explanation } from "@/gen/exercises/study/v1/explanation_pb";

import { Check } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useProgress } from "@/hooks/useProgress";
import { markdownComponents } from "@/components/markdownComponents";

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
