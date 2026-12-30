import type { Assignment } from "../gen/assignment/v1/assignment_pb.ts";
import type { ExerciseFile, LegacyExerciseFile } from "./types";

import { fromJson, type JsonObject } from "@bufbuild/protobuf";

// Relative with its extension, so the tests can run this file directly in Node
import { AssignmentSchema } from "../gen/assignment/v1/assignment_pb.ts";

/** "concept-cards" → "conceptCards", the name of its field in the `content` oneof. */
const fieldName = (kind: string) =>
  kind.replace(/-(.)/g, (_, letter: string) => letter.toUpperCase());

/** The kinds of the first format that are now one type, `typing`. */
const typingKinds = [
  "vocabulary-production",
  "prompted-recall",
  "typed-production",
];

/** What `vocabulary-production` asked for, by the word's type. */
const wordHint: Record<string, string> = {
  noun: "Noun with article",
  verb: "Verb in the infinitive",
  adjective: "Adjective in the base form",
  sentence: "Complete sentence",
};

/** Without the fields that are `undefined`, which Protobuf JSON doesn't have. */
const plainJson = (value: object): JsonObject =>
  JSON.parse(JSON.stringify(value));

const joined = (texts: (string | undefined)[], separator: string) =>
  texts.filter(Boolean).join(separator) || undefined;

/** A file of one of the `typingKinds`, as the JSON of `Typing`. */
function typingJson({ kind, data }: LegacyExerciseFile): JsonObject {
  const items: any[] = data.words ?? data.items;
  const isProduction = kind === "typed-production";
  // Here `context` came before the answer, and was usually the same for every item
  const shared =
    isProduction && items.every((item) => item.context === items[0].context)
      ? items[0]?.context
      : undefined;

  const typing = {
    // The other two kinds were for German only
    language: data.language ?? "de",
    instructions: joined([data.intro ?? data.answerHint, shared], " "),
    items: items.map((item) => ({
      id: item.id,
      prompt: isProduction
        ? joined([item.prompt, shared ? undefined : item.context], " ")
        : (item.english ?? item.prompt),
      // Files downloaded by older versions may have a single `answer`
      answers: item.answers?.length
        ? item.answers
        : item.answer
          ? [item.answer]
          : [],
      hint: wordHint[item.type] ?? item.label,
      note: isProduction
        ? joined([item.pattern, item.tip], "\n")
        : item.context || undefined,
    })),
  };

  return plainJson(typing);
}

/** A file of kind `scenario-choice`, as the JSON of `MultipleChoice`. */
const multipleChoiceJson = ({ data }: LegacyExerciseFile): JsonObject =>
  plainJson({
    // This kind was for English only
    language: "en",
    instructions: data.intro,
    items: data.items.map((item: any) => ({
      id: item.id,
      context: item.situation,
      prompt: item.prompt ?? "What do you do?",
      options: item.options.map((option: any) => ({
        text: option.text,
        correct: option.rating === "best",
        note: option.feedback,
      })),
      note: joined([item.principle, item.source], "\n"),
    })),
  });

/** A `cloze-choice` file with a `bank`, as the JSON of `GapBank`. */
const gapBankJson = ({ data }: LegacyExerciseFile): JsonObject =>
  plainJson({
    // This kind was for German only
    language: "de",
    instructions: data.intro,
    text: data.passage,
    options: data.bank,
    gaps: data.items.map((item: any) => ({
      id: item.id,
      answer: item.answer,
      note: item.explanation,
    })),
  });

/** A sentence with its gap. One without a gap asked what it means: the answer goes after it. */
const sentenceWithGap = ({ id, text }: { id: string; text?: string }) =>
  text?.includes("{{gap}}")
    ? text.replace("{{gap}}", `{{${id}}}`)
    : joined([text, `{{${id}}}`], " → ");

/** Any other `cloze-choice` file, as the JSON of `GapChoice`. */
const gapChoiceJson = ({ data }: LegacyExerciseFile): JsonObject =>
  plainJson({
    language: "de",
    instructions: data.intro,
    text: data.passage ?? data.items.map(sentenceWithGap).join("\n\n"),
    gaps: data.items.map((item: any) => ({
      id: item.id,
      // In a passage it only counted the gaps: "Lücke 1: Welche Lösung passt in den Text?"
      prompt: data.passage ? undefined : item.prompt,
      options: item.options,
      answer: item.answer,
      note: item.explanation,
    })),
  });

/** The few fields that the first format writes differently from the message's JSON. */
function messageJson({ key, kind, data }: LegacyExerciseFile): JsonObject {
  // The language was the start of the key, e.g. "de.a1.grammar.articles"
  if (kind === "explanation" || kind === "book")
    return { ...data, language: key.split(".")[0] };

  return data;
}

/** A file in the first format, as Assignment JSON. */
function legacyJson(file: LegacyExerciseFile): JsonObject {
  const { key } = file;

  if (typingKinds.includes(file.kind)) return { key, typing: typingJson(file) };

  if (file.kind === "scenario-choice")
    return { key, multipleChoice: multipleChoiceJson(file) };

  if (file.kind === "cloze-choice")
    return file.data.bank
      ? { key, gapBank: gapBankJson(file) }
      : { key, gapChoice: gapChoiceJson(file) };

  const field = fieldName(file.kind);
  const known = AssignmentSchema.oneofs[0].fields.some(
    ({ jsonName }) => jsonName === field,
  );

  return known ? { key, [field]: messageJson(file) } : { key };
}

const isLegacy = (file: ExerciseFile): file is LegacyExerciseFile =>
  "kind" in file;

/** The assignment in an exercise file; its `content.case` is undefined for a type this version doesn't know. */
export function readAssignment(file: ExerciseFile): Assignment {
  return fromJson(
    AssignmentSchema,
    isLegacy(file) ? legacyJson(file) : file,
    // A file can be newer than the app
    { ignoreUnknownFields: true },
  );
}
