// Run: node --test .agents/skills/course-design/scripts/add-course.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const root = mkdtempSync(join(tmpdir(), "course-"));
const file = join(root, "src/data/course.ts");

after(() => rmSync(root, { recursive: true, force: true }));
mkdirSync(join(root, "src/data"), { recursive: true });
writeFileSync(
  file,
  `export const languages = [{ id: "es", name: "Español" }];

export const courses: Record<string, unknown[]> = {
  // A comment that must stay
  es: [{ id: "beginner", title: "Beginner", topics: [] }],
};
`,
);
const run = (script, args, input) =>
  spawnSync("node", [join(import.meta.dirname, script), ...args], {
    input,
    encoding: "utf8",
    env: { ...process.env, DUCTOR_ROOT: root },
  });
const add = (...args) => run("add-course.mjs", args);

test("a new course is in the app, has its files, and takes exercises", async () => {
  const { status, stderr } = add(
    "music/basics",
    "--name",
    "Music",
    "--title",
    "Basics",
  );

  assert.equal(status, 0, stderr);
  const course = readFileSync(join(root, "content/music/COURSE.md"), "utf8");

  assert.match(course, /# Music course/);
  assert.match(course, /\[basics\/CONTENT\.md\]/);
  assert.doesNotMatch(course, /\{\{/);
  assert.match(
    readFileSync(join(root, "content/music/basics/CONTENT.md"), "utf8"),
    /# Basics/,
  );
  const exercise = run(
    "../../tutoring/scripts/add-typing.mjs",
    [
      "music/basics/notes/recall-1",
      ..."--title Notes --topic-title Notes --language en".split(" "),
    ],
    '{"items":[{"prompt":"Which note comes after A?","answers":["B"]}]}',
  );

  assert.equal(exercise.status, 0, exercise.stderr);
  const { languages, courses } = await import(file);

  assert.deepEqual(languages.at(-1), { id: "music", name: "Music" });
  assert.equal(courses.music[0].topics[0].exercises.length, 1);
  assert.match(readFileSync(file, "utf8"), /A comment that must stay/);
});

test("a level is added to an existing course without overwriting its files", () => {
  mkdirSync(join(root, "content/es"), { recursive: true });
  writeFileSync(join(root, "content/es/COURSE.md"), "mine");
  assert.equal(add("es/next", "--title", "Next", "--code", "N").status, 0);
  assert.equal(
    readFileSync(join(root, "content/es/COURSE.md"), "utf8"),
    "mine",
  );
  assert.match(readFileSync(file, "utf8"), /id: "next", code: "N"/);
});

test("mistakes are stopped", () => {
  const before = readFileSync(file, "utf8");

  for (const [args, message] of [
    [["es", "--title", "X"], /Give one/],
    [["es/other"], /title/],
    [["es/beginner", "--title", "X"], /already in the app/],
    [["new/one", "--title", "X"], /--name/],
    [["es/other", "--title", "X", "--name", "Y"], /leave --name out/],
  ]) {
    const { status, stderr } = add(...args);

    assert.equal(status, 1);
    assert.match(stderr, message);
  }
  assert.equal(readFileSync(file, "utf8"), before);
});
