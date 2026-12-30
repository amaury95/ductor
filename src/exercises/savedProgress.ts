import type { LogEntry } from "../gen/exercises/progress/v1/progress_pb.ts";

import {
  create,
  mergeFromJson,
  type DescMessage,
  type JsonObject,
  type JsonValue,
  type MessageShape,
} from "@bufbuild/protobuf";

// Relative with its extension, so the tests can run this file directly in Node
import { LogOutcome } from "../gen/exercises/progress/v1/progress_pb.ts";

/*
 * Progress is saved as the Protobuf JSON of its type's message, such as `LettersProgress`.
 * Progress saved before the schema existed has the same shape, except for the
 * log outcomes and the vocabulary counts, which were under `words` instead of `items`.
 */

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Log entries with an old outcome, such as "pass", under its Protobuf name. */
const renameOutcomes = (log: JsonValue) =>
  Array.isArray(log)
    ? log.map((entry) =>
        isObject(entry) && /^[a-z]+$/.test(String(entry.outcome))
          ? {
              ...entry,
              outcome: `LOG_OUTCOME_${String(entry.outcome).toUpperCase()}`,
            }
          : entry,
      )
    : log;

function currentNames(saved: JsonObject): JsonObject {
  return {
    ...saved,
    ...(isObject(saved.words) && {
      items: { ...saved.words, ...(isObject(saved.items) && saved.items) },
    }),
    ...(saved.log && { log: renameOutcomes(saved.log) }),
  };
}

/** A field's value in the smallest parts that can be read on their own. */
const parts = (value: JsonValue): JsonValue[] =>
  Array.isArray(value) ? value.map((entry) => [entry]) : [value];

const options = { ignoreUnknownFields: true };

/**
 * The saved progress as its message, empty when nothing is saved. Data may come from an older
 * version, so a part that can't be read is left out rather than losing the rest.
 */
export function readProgress<Desc extends DescMessage>(
  schema: Desc,
  saved: unknown,
): MessageShape<Desc> {
  // As plain JSON: values saved by older versions can hold `undefined`
  const json: unknown = JSON.parse(JSON.stringify(saved ?? null));

  if (!isObject(json)) return create(schema);
  const current = currentNames(json);
  let progress = create(schema);

  try {
    mergeFromJson(schema, progress, current, options);
  } catch {
    progress = create(schema);
    for (const [field, value] of Object.entries(current)) {
      const isMap = schema.fields.some(
        (f) => f.jsonName === field && f.fieldKind === "map",
      );
      const values =
        isMap && isObject(value)
          ? Object.entries(value).map(([id, entry]) => ({ [id]: entry }))
          : parts(value);

      for (const part of values)
        try {
          // Checked on its own first, so a failure can't leave half of it behind
          mergeFromJson(schema, create(schema), { [field]: part }, options);
          mergeFromJson(schema, progress, { [field]: part }, options);
        } catch {
          // Damaged: left out
        }
    }
  }

  const { log } = progress as { log?: LogEntry[] };

  if (log)
    Object.assign(progress, {
      log: log.filter(
        (entry) => entry.at && entry.outcome !== LogOutcome.UNSPECIFIED,
      ),
    });

  return progress;
}
