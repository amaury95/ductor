import type { Assignment as AssignmentModel } from "@/gen/assignment/v1/assignment_pb";

import { toJson } from "@bufbuild/protobuf";
import { StorageProvider } from "@amauryuh/data";
import { Button } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import { lazy, Suspense } from "react";

import AudioExercise from "@/exercises/AudioExercise";
import BookExercise from "@/exercises/BookExercise";
import ConceptCardsExercise from "@/exercises/ConceptCardsExercise";
import ExplanationExercise from "@/exercises/ExplanationExercise";
import GapChoiceExercise from "@/exercises/GapChoiceExercise";
import LettersExercise from "@/exercises/LettersExercise";
import MultipleChoiceExercise from "@/exercises/MultipleChoiceExercise";
import TypingExercise from "@/exercises/TypingExercise";
import GapBankExercise from "@/exercises/GapBankExercise";
import { newProgress } from "@/utils/progress";
import { useProgress } from "@/hooks/useProgress";
import LoadingBody from "@/components/LoadingBody";
import Summary from "@/components/Summary";
import { ProgressSchema } from "@/gen/exercises/progress/v1/progress_pb";
import { NextLinkProvider } from "@/providers/NextLinkProvider";
import { SeedProvider } from "@/providers/SeedProvider";

// Loaded when it's opened: the code editor is large
const CodingExercise = lazy(() => import("@/exercises/CodingExercise"));

/**
 * Shows an assignment in the view for its type, or its summary once the last attempt is finished.
 * Both get the learner's progress on it (`useProgress`), a random seed (`useSeed`) and the link to
 * the next exercise (`useNextLink`).
 */
export default function Assignment({
  uuid,
  assignment,
  next,
}: {
  /** The assignment's permanent ID; the learner's progress is saved under it, and `v1`. */
  uuid: string;
  assignment: AssignmentModel;
  /** The link to the next exercise, or null if there is none. */
  next: string | null;
}) {
  return (
    <StorageProvider
      fallback={<LoadingBody />}
      initial={toJson(ProgressSchema, newProgress(uuid))}
      uuid={`${uuid}.v1`}
      onError={(_, retry) => (
        <Layout.Body className="flex-col">
          <div className="m-auto flex max-w-sm flex-col items-center gap-4 px-4 text-center">
            <p className="text-muted" role="alert">
              Your progress couldn’t be loaded.
            </p>
            <Button onPress={retry}>Try again</Button>
          </div>
        </Layout.Body>
      )}
    >
      <SeedProvider>
        <NextLinkProvider next={next}>
          <AssignmentView content={assignment.content} />
        </NextLinkProvider>
      </SeedProvider>
    </StorageProvider>
  );
}

/** Each view renders its own Layout.Body (and Footer if needed). */
function AssignmentView({ content }: Pick<AssignmentModel, "content">) {
  const { finished } = useProgress();

  if (finished) return <Summary />;

  switch (content.case) {
    case "audio":
      return <AudioExercise content={content.value} />;
    case "book":
      return <BookExercise content={content.value} />;
    case "coding":
      return (
        <Suspense fallback={<LoadingBody />}>
          <CodingExercise content={content.value} />
        </Suspense>
      );
    case "conceptCards":
      return <ConceptCardsExercise content={content.value} />;
    case "explanation":
      return <ExplanationExercise content={content.value} />;
    case "gapChoice":
      return <GapChoiceExercise content={content.value} />;
    case "letters":
      return <LettersExercise content={content.value} />;
    case "multipleChoice":
      return <MultipleChoiceExercise content={content.value} />;
    case "typing":
      return <TypingExercise content={content.value} />;
    case "gapBank":
      return <GapBankExercise content={content.value} />;
    case undefined:
      return (
        <Layout.Body className="flex-col">
          <p className="m-auto max-w-sm px-4 text-center text-muted">
            This app can’t show this exercise yet. Update the app to open it.
          </p>
        </Layout.Body>
      );
    default:
      // A type in assignment.proto without a view above fails to compile here
      return content satisfies never;
  }
}
