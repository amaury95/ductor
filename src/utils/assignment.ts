import type { ExerciseFile } from "../content/types";
import type { Assignment } from "../gen/assignment/v1/assignment_pb.ts";

import { fromJson } from "@bufbuild/protobuf";

// Relative with its extension, so the tests can run this file directly in Node
import { AssignmentSchema } from "../gen/assignment/v1/assignment_pb.ts";

/** The assignment in an exercise file; its `content.case` is undefined for a type this version doesn't know. */
export function readAssignment(file: ExerciseFile): Assignment {
  // A file can be newer than the app
  return fromJson(AssignmentSchema, file, { ignoreUnknownFields: true });
}
