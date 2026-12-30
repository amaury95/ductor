// Runs the example in every exercise guide, and the mistakes the scripts must stop.
// Run: node --test .agents/skills/tutoring/scripts/exercise.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { AssignmentSchema } from "../../../../src/gen/assignment/v1/assignment_pb.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repository = resolve(here, "../../../..");
const guides = join(here, "../references/exercises");
const temp = [];

after(() =>
  temp.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
);

const courseData = `export const courses: Record<string, unknown[]> = {
  // A comment that must stay
  es: [
    {
      id: "beginner",
      title: "Beginner",
      topics: [
        {
          id: "food",
          title: "Food",
          exercises: [{ title: "Words", route: "es/beginner/food/words" }],
        },
        { id: "travel", title: "Travel", exercises: [] },
      ],
    },
  ],
};
`;

/** An empty project with a small course. */
function project() {
  const root = mkdtempSync(join(tmpdir(), "exercise-"));

  temp.push(root);
  mkdirSync(join(root, "src/data"), { recursive: true });
  mkdirSync(join(root, "content"));
  writeFileSync(join(root, "src/data/course.ts"), courseData);
  writeFileSync(join(root, "recording.mp3"), "ID3");
  writeFileSync(join(root, "stories.epub"), "PK");

  return root;
}

const run = (root, command) =>
  spawnSync(
    "bash",
    ["-c", command.replaceAll(" .agents/skills/tutoring/scripts", ` ${here}`)],
    {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, DUCTOR_ROOT: root },
    },
  );
/** Every exercise in a project's course. */
const exercises = async (root) => {
  const path = join(root, "src/data/course.ts");
  const { courses } = await import(
    `${pathToFileURL(path).href}?${readFileSync(path).length}-${Date.now()}`
  );

  return Object.values(courses)
    .flat()
    .flatMap((level) => level.topics)
    .flatMap((topic) => topic.exercises);
};
/** The route the home page would show: the one with the latest date. */
const current = async (root) =>
  (await exercises(root))
    .filter((e) => e.date)
    .sort((a, b) => b.date.localeCompare(a.date))[0].route;
const typing = (route, data, options = '--title "T"') =>
  `node ${here}/add-typing.mjs ${route} ${options} <<'JSON'\n${typeof data === "string" ? data : JSON.stringify(data)}\nJSON`;
const item = { prompt: "bread", answers: ["el pan"] };
const route = "es/beginner/food/new";

test("every exercise type has a script and a guide, and the guide's example works", async () => {
  const names = AssignmentSchema.oneofs[0].fields.map((field) =>
    field.name.replaceAll("_", "-"),
  );

  assert.deepEqual(
    readdirSync(guides).sort(),
    names.map((name) => `${name}.md`).sort(),
  );
  await Promise.all(
    names.map(async (name) => {
      const root = project();
      const [, command] = readFileSync(
        join(guides, `${name}.md`),
        "utf8",
      ).match(/```bash\n(.*?)\n```/s);
      const { status, stderr } = run(root, command);

      assert.equal(status, 0, `${name}: ${stderr}`);
      const [, added] = command.match(/\.mjs (\S+)/);
      const file = JSON.parse(
        readFileSync(join(root, "content", `${added}.json`), "utf8"),
      );

      assert.equal(file.key.split(".")[0].length, 2);
      assert.ok(
        (await exercises(root)).some((e) => e.route === added),
        name,
      );
    }),
  );
});

test("an exercise goes at the end of its topic, and nothing else changes", () => {
  const root = project();
  const path = join(root, "src/data/course.ts");
  const before = readFileSync(path, "utf8");
  const { stderr } = run(root, typing(route, { items: [item] }));
  const lines = before.split("\n");
  const added = readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => !lines.includes(line));

  assert.equal(stderr, "");
  assert.match(added.join(), /food\/new/);
  assert.match(readFileSync(path, "utf8"), /A comment that must stay/);
  assert.ok(added.length <= 4, added.join("\n"));
});

test("--current and set-current choose what the home page shows", async () => {
  const root = project();

  run(root, typing(route, { items: [item] }, '--title "T" --current'));
  assert.equal(await current(root), route);
  const other = "es/beginner/food/words";

  // Dates are to the second
  await new Promise((done) => setTimeout(done, 1100));
  assert.equal(run(root, `node ${here}/set-current.mjs ${other}`).status, 0);
  assert.equal(await current(root), other);
});

test("--next chooses the exercise to go to next", async () => {
  const root = project();
  const next = "es/beginner/food/words";

  run(root, typing(route, { items: [item] }, `--title "T" --next ${next}`));
  assert.equal(
    (await exercises(root)).find((e) => e.route === route).next,
    next,
  );
});

test("mistakes are stopped before anything is written", () => {
  const root = project();
  const path = join(root, "src/data/course.ts");
  const before = readFileSync(path, "utf8");

  for (const [command, message] of [
    [typing(route, "{"), /isn't valid JSON/],
    [typing(route, { items: [] }), /no items/],
    [typing(route, { items: [item, item] }), /"id" of its own/],
    [typing(route, { items: [{ ...item, answer: "x" }] }), /answer/],
    [typing(route, { items: [{ ...item, note: " " }] }), /"note" is empty/],
    [
      typing(route, { items: [{ ...item, hint: "el pan" }] }),
      /gives the answer away/,
    ],
    [
      typing(route, {
        items: [{ ...item, image: "https://en.wikipedia.org/wiki/Bread" }],
      }),
      /isn't the address of a picture/,
    ],
    [typing(route, { items: [item] }, ""), /title/],
    [
      typing(
        route,
        { items: [item] },
        '--title "T" --next es/beginner/food/no',
      ),
      /--next: no exercise/,
    ],
    [typing("es/beginner/x", { items: [item] }), /Give one route/],
    [
      typing("es/beginner/nowhere/homework-1", { items: [item] }),
      /no topic "nowhere"/,
    ],
    [typing("es/z9/nowhere/homework-1", { items: [item] }), /no level "z9"/],
  ]) {
    const { status, stderr } = run(root, command);

    assert.equal(status, 1, command);
    assert.match(stderr, message);
  }
  assert.equal(readFileSync(path, "utf8"), before);
  assert.ok(!existsSync(join(root, "content/es")));
});

test("an existing route or key isn't used twice, and --replace keeps the key", () => {
  const root = project();
  const file = join(root, "content", `${route}.json`);

  run(root, typing(route, { items: [item] }));
  assert.match(
    run(root, typing(route, { items: [item] })).stderr,
    /already exists/,
  );
  assert.match(
    run(
      root,
      typing(
        "es/beginner/food/other",
        { items: [item] },
        '--title "T" --dry-run',
      ),
    ).stdout,
    /Nothing was written/,
  );
  const next = { items: [{ prompt: "minus one", answers: ["-1"] }] };

  assert.equal(run(root, typing(route, next, "--replace")).status, 0);
  const { key, typing: saved } = JSON.parse(readFileSync(file, "utf8"));

  assert.equal(key, route.replaceAll("/", "."));
  assert.deepEqual(saved.items[0].answers, ["-1", "−1"]);
});

test("a coding problem's tests are checked with its solution, which isn't stored", () => {
  const root = project();
  const add = (name, data) =>
    run(
      root,
      `node .agents/skills/tutoring/scripts/add-coding.mjs es/beginner/food/${name} --title "T" <<'JSON'\n${JSON.stringify(
        {
          problem: "Double it.",
          solution: "print(int(input()) * 2)",
          tests: [
            { id: "one", input: "1" },
            { id: "two", input: "2", output: "4" },
          ],
          ...data,
        },
      )}\nJSON`,
    );

  assert.equal(add("good").status, 0);
  const { coding } = JSON.parse(
    readFileSync(join(root, "content/es/beginner/food/good.json"), "utf8"),
  );

  assert.equal(coding.tests[0].output, "2\n");
  assert.ok(!("solution" in coding));
  for (const [data, message] of [
    [{ solution: "print(3)" }, /the test expects/],
    [{ solution: "print(1 / 0)" }, /ZeroDivisionError/],
    [{ solution: undefined }, /your own solution/],
    [{ timeLimitMs: 1 }, /too close to the limit/],
    [{ tests: [{ id: "one", input: "1" }] }, /two or more tests/],
  ])
    assert.match(add("bad", data).stderr, message);
});
