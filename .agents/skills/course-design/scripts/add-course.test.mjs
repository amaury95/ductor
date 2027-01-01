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
const spanish = join(root, "src/data/courses/es.ts");

after(() => rmSync(root, { recursive: true, force: true }));
mkdirSync(join(root, "src/data/courses"), { recursive: true });
writeFileSync(
  file,
  `// A comment that must stay
import es from "./courses/es.ts";

export const languages = [{ id: "es", name: "Español" }];

export const courses: Record<string, unknown[]> = { es };
`,
);
writeFileSync(
  spanish,
  `const levels: unknown[] = [{ id: "beginner", title: "Beginner", topics: [] }];

export default levels;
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
  assert.match(course, /\[Basics\]\(basics\/CONTENT\.md\)/);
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
  assert.match(readFileSync(spanish, "utf8"), /id: "next", code: "N"/);
});

test("a course can have two words in its ID", async () => {
  const { status, stderr } = add(
    ...["music-extra/songs", "--name", "More music", "--title", "Songs"],
  );

  assert.equal(status, 0, stderr);
  const { courses } = await import(`${file}?again`);

  assert.equal(courses["music-extra"][0].id, "songs");
});

test("mistakes are stopped", () => {
  const read = () => [file, spanish].map((path) => readFileSync(path, "utf8"));
  const before = read();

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
  assert.deepEqual(read(), before);
});
