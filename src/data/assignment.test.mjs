// Checks that every exercise file fits the assignment schema. Run: node --test src/data/assignment.test.mjs
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { toJson } from "@bufbuild/protobuf";

import { readAssignment } from "../content/assignment.ts";
import { AssignmentSchema } from "../gen/assignment/v1/assignment_pb.ts";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));

const hints = {
  noun: "Noun with article",
  verb: "Verb in the infinitive",
  adjective: "Adjective in the base form",
  sentence: "Complete sentence",
};

/** The first-format kinds that are now part of `typing` or one of the choice types. */
const merged = {
  "vocabulary-production": ({ words }) => ({
    typing: {
      language: "de",
      items: words.map(({ id, type, english, answers, context }) => ({
        id,
        prompt: english,
        answers,
        hint: hints[type],
        note: context,
      })),
    },
  }),
  "prompted-recall": ({ language, answerHint, items }) => ({
    typing: {
      language,
      instructions: answerHint,
      items: items.map(({ id, prompt, answers, context }) => ({
        id,
        prompt,
        answers,
        ...(context && { note: context }),
      })),
    },
  }),
  "typed-production": ({ intro, items }) => ({
    typing: {
      language: "de",
      // In every published file, all items share one context
      instructions: `${intro} ${items[0].context}`,
      items: items.map(({ id, prompt, answers, label, pattern, tip }) => ({
        id,
        prompt,
        answers,
        hint: label,
        note: `${pattern}\n${tip}`,
      })),
    },
  }),
  "cloze-choice": ({ intro, passage, bank, items }) => {
    const gaps = items.map(({ id, prompt, options, answer, explanation }) => ({
      id,
      ...(!passage && { prompt }),
      ...(!bank && { options }),
      answer,
      note: explanation,
    }));
    const shared = { language: "de", instructions: intro };

    if (bank)
      return { gapBank: { ...shared, text: passage, options: bank, gaps } };
    const sentences = items.map(({ id, text }) => {
      const [before, after] = (text ?? "").split("{{gap}}");

      return after === undefined
        ? `${before} → {{${id}}}`
        : `${before}{{${id}}}${after}`;
    });

    return {
      gapChoice: { ...shared, text: passage ?? sentences.join("\n\n"), gaps },
    };
  },
  "scenario-choice": ({ intro, items }) => ({
    multipleChoice: {
      language: "en",
      instructions: intro,
      items: items.map(
        ({ id, situation, prompt, options, principle, source }) => ({
          id,
          context: situation,
          prompt: prompt ?? "What do you do?",
          options: options.map(({ text, rating, feedback }) => ({
            text,
            ...(rating === "best" && { correct: true }),
            note: feedback,
          })),
          note: `${principle}\n${source}`,
        }),
      ),
    },
  }),
};

/** The file as its assignment's JSON, written here a second time to check the reader. */
function expected(file) {
  // Already in the schema's format: reading it must not change or drop anything
  if (!("kind" in file)) return file;

  const { key, kind, data } = file;

  if (merged[kind]) return { key, ...merged[kind](data) };

  const json = structuredClone(data);

  if (kind === "explanation" || kind === "book")
    json.language = key.split(".")[0];

  return {
    key,
    [kind.replace(/-(.)/g, (_, letter) => letter.toUpperCase())]: json,
  };
}

test("every exercise file becomes an assignment with nothing lost", () => {
  const files = globSync("content/**/*.json");

  for (const path of files) {
    const file = read(path);
    const assignment = readAssignment(file);

    assert.ok(assignment.content.case, `${path}: unknown type`);
    assert.deepEqual(
      toJson(AssignmentSchema, assignment),
      expected(file),
      path,
    );
  }
});

test("a vocabulary file with the old single answer still opens", () => {
  const { content } = readAssignment({
    key: "k",
    kind: "vocabulary-production",
    data: {
      words: [
        { id: "a", type: "noun", english: "x", answer: "der X", context: "" },
      ],
    },
  });

  assert.deepEqual(content.value.items[0].answers, ["der X"]);
});

test("a typed-production file whose items differ in context keeps each one", () => {
  const { content } = readAssignment({
    key: "k",
    kind: "typed-production",
    data: {
      items: [
        { id: "a", prompt: "Bitte.", context: "Im Büro.", answers: ["x"] },
        { id: "b", prompt: "Danke.", answers: ["y"] },
      ],
    },
  });

  assert.equal(content.value.instructions, undefined);
  assert.deepEqual(
    content.value.items.map((item) => item.prompt),
    ["Bitte. Im Büro.", "Danke."],
  );
});

test("a type this version doesn't know has no content", () => {
  const old = { key: "k", kind: "from-the-future", data: { a: 1 } };

  assert.equal(readAssignment(old).content.case, undefined);
  assert.equal(
    readAssignment({ key: "k", fromTheFuture: { a: 1 } }).content.case,
    undefined,
  );
});

const unique = (list) => new Set(list).size === list.length;
const contents = (type) =>
  globSync("content/**/*.json")
    .map((path) => ({ path, content: readAssignment(read(path)).content }))
    .filter(({ content }) => content.case === type)
    .map(({ path, content }) => ({ path, ...content.value }));

test("every question has exactly one correct option, and no option twice", () => {
  for (const { path, items } of contents("multipleChoice"))
    for (const { id, options } of items) {
      const name = `${path}: ${id}`;

      assert.ok(options.length > 1, name);
      assert.equal(options.filter((o) => o.correct).length, 1, name);
      assert.ok(unique(options.map((o) => o.text)), name);
    }
});

test("every gap is in its text once, in order, and its answer can be chosen", () => {
  const files = [...contents("gapChoice"), ...contents("gapBank")];

  assert.ok(files.length > 0);
  for (const { path, text, gaps, options: bank } of files) {
    assert.deepEqual(
      [...text.matchAll(/\{\{(.*?)\}\}/g)].map((match) => match[1]),
      gaps.map((gap) => gap.id),
      path,
    );
    for (const { id, answer, options } of gaps) {
      const choices = options ?? bank;

      assert.ok(choices.length > 1 && unique(choices), `${path}: ${id}`);
      assert.ok(choices.includes(answer), `${path}: ${id}`);
    }
    // An option of the bank can fill only one gap
    if (bank) assert.ok(unique(gaps.map((gap) => gap.answer)), path);
  }
});

test("the test course has an exercise of every type, in the schema's format", () => {
  const files = globSync("content/test/**/*.json").map(read);

  assert.ok(files.every((file) => !("kind" in file)));
  for (const { explanation, book } of files)
    if (explanation ?? book) assert.ok((explanation ?? book).language);
  assert.deepEqual(
    [...new Set(files.map((file) => readAssignment(file).content.case))].sort(),
    AssignmentSchema.oneofs[0].fields.map((field) => field.localName).sort(),
  );
});
