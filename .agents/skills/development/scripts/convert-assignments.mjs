// Rewrites exercise files from { key, kind, data } to Assignment JSON (proto/assignment/v1/assignment.proto).
// Files already converted are left alone. Usage: node .agents/skills/development/scripts/convert-assignments.mjs content/test
// Delete this script once every folder under content/ is converted.
import assert from "node:assert/strict";
import { globSync, readFileSync, writeFileSync } from "node:fs";

import { equals, toJson } from "@bufbuild/protobuf";

import { readAssignment } from "../../../../src/content/assignment.ts";
import { AssignmentSchema } from "../../../../src/gen/assignment/v1/assignment_pb.ts";

const [folder] = process.argv.slice(2);

if (!folder) throw new Error("Which folder? For example: content/test");

/** Every text, number and true/false in a value, to compare files whose field order differs. */
const values = (value) =>
  value !== null && typeof value === "object"
    ? Object.values(value).flatMap(values)
    : [String(value)];

// Everything is checked before anything is written
const converted = globSync(`${folder}/**/*.json`)
  .map((path) => ({ path, file: JSON.parse(readFileSync(path, "utf8")) }))
  .filter(({ file }) => "kind" in file)
  .map(({ path, file }) => {
    const assignment = readAssignment(file);
    const json = toJson(AssignmentSchema, assignment);

    assert.ok(assignment.content.case, `${path}: unknown kind ${file.kind}`);
    assert.ok(equals(AssignmentSchema, readAssignment(json), assignment), path);
    // These types drop some fields of the first format and join others
    if (/typing|choice|gapBank/i.test(assignment.content.case)) {
      const { direction, answerLabel, letters, bank, ...kept } = file.data;
      const text = values(json).join("\n");

      for (const item of kept.words ?? kept.items) {
        delete item.type;
        delete item.completedText;
        // In a passage, the prompt only counted the gaps
        if (kept.passage) delete item.prompt;
        item.text = item.text?.replace("{{gap}}", `{{${item.id}}}`) ?? "";
        for (const option of item.options ?? []) {
          delete option.id;
          delete option.rating;
        }
      }
      for (const value of values(kept))
        assert.ok(text.includes(value), `${path}: "${value}" would be lost`);

      return { path, json };
    }
    assert.deepEqual(
      values(json).sort(),
      values({
        key: file.key,
        data: file.data,
        // New in the schema, taken from the key
        ...(["explanation", "book"].includes(file.kind) && {
          language: file.key.split(".")[0],
        }),
      }).sort(),
      `${path}: something would be lost`,
    );

    return { path, json };
  });

for (const { path, json } of converted) {
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
  console.log(`converted ${path}`);
}
console.log(`${converted.length} converted`);
