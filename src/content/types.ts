import type { JsonObject } from "@bufbuild/protobuf";

/** An exercise file in public/content: an `Assignment` as Protobuf JSON. */
export type ExerciseFile = JsonObject & { key: string };

/**
 * What every exercise view receives: `Content` is its generated Protobuf message. The learner's
 * progress comes from `useProgress`, saved where `Assignment` says.
 */
export type ExerciseProps<Content> = { content: Content };
