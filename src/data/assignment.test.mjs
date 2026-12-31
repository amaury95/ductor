// Checks that every exercise file fits the assignment schema. Run: node --test src/data/assignment.test.mjs
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { toJson } from "@bufbuild/protobuf";
import katex from "katex";

import { readAssignment } from "../utils/assignment.ts";
import { AssignmentSchema } from "../gen/assignment/v1/assignment_pb.ts";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));

test("every exercise file becomes an assignment with nothing lost", () => {
  const files = globSync("content/**/*.json");

  for (const path of files) {
    const file = read(path);
    const assignment = readAssignment(file);

    assert.ok(assignment.content.case, `${path}: unknown type`);
    assert.deepEqual(toJson(AssignmentSchema, assignment), file, path);
  }
});

test("a type this version doesn't know has no content", () => {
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

test("the test course has an exercise of every type", () => {
  const files = globSync("content/test/**/*.json").map(read);

  for (const { explanation, book } of files)
    if (explanation ?? book) assert.ok((explanation ?? book).language);
  assert.deepEqual(
    [...new Set(files.map((file) => readAssignment(file).content.case))].sort(),
    AssignmentSchema.oneofs[0].fields.map((field) => field.localName).sort(),
  );
});

test("every formula can be shown", () => {
  const texts = [
    ...contents("explanation").map(({ path, markdown }) => [path, markdown]),
    ...contents("coding").map(({ path, problem }) => [path, problem]),
  ];

  for (const [path, text] of texts) {
    // Dollar signs in code, or after a backslash, aren't formulas
    const prose = text.replace(/```[^]*?```|`[^`]*`|\\\$/g, "");

    assert.equal((prose.match(/\$/g) ?? []).length % 2, 0, `${path}: odd $`);
    for (const [, block, inline] of prose.matchAll(
      /\$\$([^]+?)\$\$|\$([^$]+)\$/g,
    ))
      assert.doesNotThrow(() => katex.renderToString(block ?? inline), path);
  }
});
