import type { JsonObject } from "@bufbuild/protobuf";

/** An exercise file in public/content: an `Assignment` as Protobuf JSON, or still in the first format. */
export type ExerciseFile = (JsonObject & { key: string }) | LegacyExerciseFile;

/** The first format, which devices may keep in their downloads after a file is converted. */
export type LegacyExerciseFile = {
  /** Stable id to track the learner's progress on this exercise. */
  key: string;
  /** The assignment type, in kebab case, e.g. "concept-cards". */
  kind: string;
  /** The assignment's content, with the fields of its Protobuf message. */
  data: any;
};

/**
 * What every exercise view receives: `Content` is its generated Protobuf message. The learner's
 * progress comes from `useProgress`, saved where `Assignment` says.
 */
export type ExerciseProps<Content> = { content: Content };
