// Content checks for the mathematics course. Run: node --test src/data/math.test.mjs
// Checks every content file under content/math (skipping the books symlink), the writing
// rules of the course (data/courses/math/guide.md), and that every math route in course.ts has a file.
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

const checks = {
  explanation: (d) => {
    assert.ok(text(d.markdown), "markdown");
    // Backticks mark target-language words in explanations, and _ is Markdown emphasis.
    assert.ok(!d.markdown.includes("`"), "no backticks in math lessons");
    assert.ok(!d.markdown.includes("_"), "no underscores in math lessons");
  },
  conceptCards: (d) => {
    assert.ok(d.cards.length > 0, "cards");
    assert.ok(unique(d.cards.map((c) => c.id)), "unique card ids");
    for (const c of d.cards)
      assert.ok(text(c.id) && text(c.prompt) && text(c.answer), c.id);
  },
  typing: (d) => {
    assert.ok(d.items.length > 0, "items");
    assert.ok(unique(d.items.map((i) => i.id)), "unique item ids");
    for (const i of d.items) {
      assert.ok(text(i.prompt), i.id);
      assert.ok(
        i.answers.length > 0 && i.answers.every(text),
        `${i.id}: answers`,
      );
      // A negative answer must also accept the other minus sign.
      for (const a of i.answers) {
        if (a.startsWith("-"))
          assert.ok(i.answers.includes(`−${a.slice(1)}`), `${i.id}: − variant`);
        if (a.startsWith("−"))
          assert.ok(i.answers.includes(`-${a.slice(1)}`), `${i.id}: - variant`);
      }
    }
  },
  // assignment.test.mjs checks that exactly one option is correct
  multipleChoice: (d) => {
    assert.ok(unique(d.items.map((i) => i.id)), "unique item ids");
    for (const item of d.items) {
      assert.ok(text(item.context), item.id);
      for (const o of item.options)
        assert.ok(text(o.text) && text(o.note), `${item.id}: ${o.text}`);
    }
  },
};

const mathFiles = files(join(content, "math"));

for (const path of mathFiles) {
  const name = relative(content, path);

  test(name, () => {
    const { key, content: exercise } = read(path);
    const route = name.replace(/\.json$/, "");

    assert.ok(
      exercise.case in checks,
      `${exercise.case} is not used by the math course`,
    );
    assert.equal(
      key,
      `en.math.nt.${route.split("/")[2].split("-")[0]}.${route.split("/")[3]}`,
      "key is en.math.nt.m{NN}.{exercise}",
    );
    checks[exercise.case](exercise.value);
  });
}

test("math keys are unique", () => {
  const keys = mathFiles.map((p) => read(p).key);

  assert.ok(unique(keys));
});

test("every math route in course.ts has a content file", () => {
  const course = readFileSync(join(root, "src/data/course.ts"), "utf8");
  const routes = [...course.matchAll(/"(math\/[^"]+)"/g)].map((m) => m[1]);

  assert.ok(routes.length > 0);
  for (const route of routes)
    assert.ok(statSync(join(content, `${route}.json`)).isFile(), route);
});

test("the books are a symlink, never a folder", () => {
  for (const level of readdirSync(join(content, "math"))) {
    const books = join(content, "math", level, "books");
    const entry = readdirSync(join(content, "math", level), {
      withFileTypes: true,
    }).find((e) => e.name === "books");

    if (entry) assert.ok(entry.isSymbolicLink(), `${books} must be a symlink`);
  }
});
