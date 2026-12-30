// Content checks for the social-skills course. Run: node --test src/data/social.test.mjs
// Checks every content file under content/social and content/test/views for the social kinds,
// and that every social route in course.ts has a file.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

import { readAssignment } from "../content/assignment.ts";

const root = new URL("../../", import.meta.url).pathname;
const content = join(root, "content");

/** JSON exercise files below a folder, skipping symlinks (the books). */
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isSymbolicLink()) return [];
    if (entry.isDirectory()) return files(path);

    return entry.name.endsWith(".json") ? [path] : [];
  });
}

const unique = (ids) => new Set(ids).size === ids.length;
const text = (value) => typeof value === "string" && value.trim().length > 0;

/** The assignment in a file, whichever format it is in. */
const read = (path) => readAssignment(JSON.parse(readFileSync(path, "utf8")));

/** By assignment type. */
const checks = {
  explanation: (d) => assert.ok(text(d.markdown), "markdown"),
  conceptCards: (d) => {
    assert.ok(d.cards.length > 0, "cards");
    assert.ok(unique(d.cards.map((c) => c.id)), "unique card ids");
    for (const c of d.cards)
      assert.ok(text(c.id) && text(c.prompt) && text(c.answer), c.id);
  },
  // assignment.test.mjs checks that exactly one option is correct
  multipleChoice: (d) => {
    assert.ok(unique(d.items.map((i) => i.id)), "unique item ids");
    for (const item of d.items) {
      assert.ok(text(item.context) && text(item.note), item.id);
      for (const o of item.options) assert.ok(text(o.text) && text(o.note), `${item.id}: ${o.text}`);
    }
  },
};

const socialFiles = files(join(content, "social"));
const testFiles = files(join(content, "test", "views")).filter((path) => {
  const { key, content: exercise } = read(path);

  // The German test exercises aren't written to the social rules
  return !key.startsWith("de.") && exercise.case !== "explanation" && exercise.case in checks;
});

for (const path of [...socialFiles, ...testFiles]) {
  const name = relative(content, path);

  test(name, () => {
    const { key, content: exercise } = read(path);

    assert.ok(text(key), "key");
    assert.ok(exercise.case in checks, `${exercise.case} is not a social type`);
    if (name.startsWith("social/"))
      assert.match(key, /^en\.social\./, "social keys start with en.social.");
    checks[exercise.case](exercise.value);
  });
}

test("social keys are unique", () => {
  const keys = socialFiles.map((p) => read(p).key);

  assert.ok(unique(keys));
});

test("every social route in course.ts has a content file", () => {
  const course = readFileSync(join(root, "src/data/course.ts"), "utf8");
  const routes = [...course.matchAll(/"(social\/[^"]+)"/g)].map((m) => m[1]);

  assert.ok(routes.length > 0);
  for (const route of routes)
    assert.ok(statSync(join(content, `${route}.json`)).isFile(), route);
});
