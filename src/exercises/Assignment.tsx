import type { Assignment as AssignmentModel } from "@/gen/assignment/v1/assignment_pb";

import { Data } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";

import AudioExercise from "./AudioExercise";
import BookExercise from "./BookExercise";
import ConceptCardsExercise from "./ConceptCardsExercise";
import ExplanationExercise from "./ExplanationExercise";
import GapChoiceExercise from "./GapChoiceExercise";
import LettersExercise from "./LettersExercise";
import MultipleChoiceExercise from "./MultipleChoiceExercise";
import TypingExercise from "./TypingExercise";
import GapBankExercise from "./GapBankExercise";

import { NextLinkProvider } from "@/providers/NextLinkProvider";
import { SeedProvider } from "@/providers/SeedProvider";

/**
 * Shows an assignment in the view for its type, and gives the view the place where the learner's
 * progress on it is saved, a random seed (`useSeed`) and the link to the next exercise (`useNextLink`).
 */
export default function Assignment({
  uuid,
  assignment,
  next,
}: {
  /** The assignment's permanent ID; the learner's progress is saved under it. */
  uuid: string;
  assignment: AssignmentModel;
  /** The link to the next exercise, or null if there is none. */
  next: string | null;
}) {
  return (
    <Data.Store storeKey={uuid}>
      <SeedProvider>
        <NextLinkProvider next={next}>
          <AssignmentView content={assignment.content} />
        </NextLinkProvider>
      </SeedProvider>
    </Data.Store>
  );
}

/** Each view renders its own Layout.Body (and Footer if needed). */
function AssignmentView({ content }: Pick<AssignmentModel, "content">) {
  switch (content.case) {
    case "audio":
      return <AudioExercise content={content.value} />;
    case "book":
      return <BookExercise content={content.value} />;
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
