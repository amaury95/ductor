// Run: node --test .agents/skills/tutoring/scripts/progress.test.mjs
// Made-up course and answers: never put a learner's real logs in the repository.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  difference,
  findItem,
  parseLog,
  readContent,
  rulePattern,
  skillOf,
  skillStates,
} from "./progress.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "progress.mjs");
const temp = [];

after(() =>
  temp.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
);

/** A project with one German topic of two exercises, and a store that's set up. */
function project() {
  const root = mkdtempSync(join(tmpdir(), "progress-"));

  temp.push(root);
  const words = [
    ["bread", "das Brot"],
    ["milk", "die Milch"],
    ["cheese", "der Käse"],
  ].map(([english, answer]) => ({
    id: english,
    prompt: english,
    answers: [answer],
  }));

  mkdirSync(join(root, "content/de/a1/food"), { recursive: true });
  for (const n of [1, 2])
    writeFileSync(
      join(root, `content/de/a1/food/words-${n}.json`),
      JSON.stringify({
        key: `de.a1.food.words-${n}`,
        typing: { items: words },
      }),
    );
  mkdirSync(join(root, "courses"));
  writeFileSync(
    join(root, "course.ts"),
    'import de from "./courses/de.ts";\n\nexport const courses = { de };\n',
  );
  writeFileSync(
    join(root, "courses/de.ts"),
    `const levels: unknown[] = [{ id: "a1", title: "Beginner", topics: [{ id: "food", title: "Food", exercises: [
      { title: "Words 1", route: "de/a1/food/words-1", date: "2026-01-02T00:00:00Z" }, { title: "Words 2", route: "de/a1/food/words-2", date: "2026-01-01T00:00:00Z" }] }] }];

export default levels;
`,
  );
  mkdirSync(join(root, "data/courses/de"), { recursive: true });
  writeFileSync(
    join(root, "data/courses/de/rules.tsv"),
    "id\tdescription\tpattern\nnoun-gender\tder, die or das with a noun\t^(der|die|das) \\p{Lu}\n",
  );
  const dir = join(root, "progress");
  const run = (args, input) => {
    const r = spawnSync("node", [script, ...args, "--dir", dir], {
      input,
      encoding: "utf8",
    });

    return { ok: r.status === 0, out: r.stdout + r.stderr };
  };

  execFileSync("node", [
    script,
    "init",
    "--dir",
    dir,
    "--lang",
    "de",
    "--course-data",
    join(root, "course.ts"),
    "--content",
    join(root, "content"),
  ]);
  const events = () =>
    readFileSync(join(dir, "de/a1/events.jsonl"), "utf8")
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));

  return { dir, run, events };
}

const log = ({
  exercise = "Words 1",
  exported = "2026-05-01 10:10",
  rounds,
}) => `Ductor exercise log
===================
Exercise: ${exercise}
Course:   A1 Beginner, Food
Exported: ${exported}

Summary
-------
In this log: 3 correct, 2 mistakes, 0 passed (60% accuracy)

${rounds.join("\n\n")}
`;
const round1 = `Round 1, first try: 1/3 items right
-----------------------------------

1. 2026-05-01 10:01  Mistake
   Task:     milk
   Answer:   der Milch
   Expected: die Milch

2. 2026-05-01 10:01  Mistake
   Task:     milk
   Answer:   der Milch
   Expected: die Milch

3. 2026-05-01 10:02  Passed
   Task:     cheese
   Expected: der Käse`;
const clean = (n) => `Round ${n}, first try: 3/3 items right
-----------------------------------

No mistakes.`;

test("a log becomes attempts, a score and the answers that were right", () => {
  const { run, events } = project();
  const r = run(["import"], log({ rounds: [round1] }));

  assert.ok(r.ok, r.out);
  const all = events();

  assert.equal(
    all.filter((e) => e.type === "attempt").length,
    3,
    "the repeated mistake counts twice",
  );
  assert.equal(new Set(all.map((e) => e.id)).size, all.length);
  const round = all.find((e) => e.type === "round");

  assert.deepEqual(round.score, [1, 3]);
  assert.deepEqual(round.right, [{ item: "bread", skill: "word:das Brot" }]);
});

test("the same log again, or a longer one, adds only what's new", () => {
  const { run, events } = project();

  run(["import"], log({ rounds: [round1] }));
  const before = events().length;

  assert.match(run(["import"], log({ rounds: [round1] })).out, /nothing new/);
  // Logs copied before the app was renamed
  assert.match(
    run(
      ["import"],
      log({ rounds: [round1] }).replace("Ductor", "Language Builder"),
    ).out,
    /nothing new/,
  );
  assert.equal(events().length, before);
  run(
    ["import"],
    log({ exported: "2026-05-02 09:00", rounds: [round1, clean(2)] }),
  );
  assert.equal(events().length, before + 1);
  assert.match(
    run(["import"], log({ rounds: [round1] })).out,
    /nothing new/,
    "an older export",
  );
});

test("logs mangled by chat apps give the same events", () => {
  const text = log({ rounds: [round1, clean(2)] });
  const forms = [
    text,
    text
      .replace(/^[-=]+$/gm, "")
      .replace(/^\s+/gm, "")
      .replace(/^\d+\. /gm, ""),
    text.replace(/\s+/g, " "),
  ].map((form) => {
    const { run, events } = project();
    const r = run(["import"], form);

    assert.ok(r.ok, r.out);

    return events();
  });

  assert.deepEqual(forms[1], forms[0]);
  assert.deepEqual(forms[2], forms[0]);
});

test("a round that contradicts the saved one is refused until it's named a new history", () => {
  const { run } = project();
  const other = round1.replaceAll("der Milch", "das Milch");

  run(["import"], log({ rounds: [round1] }));
  const r = run(
    ["import"],
    log({ exported: "2026-05-03 09:00", rounds: [other] }),
  );

  assert.ok(!r.ok);
  assert.match(r.out, /--history 2/);
  assert.ok(
    run(
      ["import", "--history", "2"],
      log({ exported: "2026-05-03 09:00", rounds: [other] }),
    ).ok,
  );
});

test("an unfinished round saves its score but claims no right answers", () => {
  const { run, events } = project();

  run(["import"], log({ rounds: [round1.replace("1/3", "0/2")] }));
  assert.deepEqual(events().find((e) => e.type === "round").right, []);
});

test("causes decide what counts, and the learner's word beats the agent's", () => {
  const { run, events, dir } = project();

  run(["import"], log({ rounds: [round1] }));
  const ids = events()
    .filter((e) => e.outcome === "mistake")
    .map((e) => e.id)
    .join(",");
  const state = () => readFileSync(join(dir, "de/a1/STATE.md"), "utf8");

  assert.match(state(), /2 mistakes have no cause yet/);
  assert.ok(run(["judge", ids, "--cause", "gap", "--rules", "noun-gender"]).ok);
  assert.match(state(), /word:die Milch · 2 gaps/);
  assert.match(state(), /noun-gender · weak · 2 gaps/);
  run(["judge", ids, "--cause", "typo", "--by-learner"]);
  run(["judge", ids, "--cause", "gap"]);
  assert.doesNotMatch(state(), /word:die Milch/);
  assert.match(state(), /word:der Käse · 1 gap/, "a pass is a gap by itself");
});

test("words seen for the first time count as nothing, passes included", () => {
  const { run, events, dir } = project();

  run(["import"], log({ rounds: [round1] }));
  const { route } = events().find((e) => e.outcome === "pass");

  assert.match(run(["judge", route, "--cause", "new"]).out, /Judged 3 as new/);
  const state = readFileSync(join(dir, "de/a1/STATE.md"), "utf8");

  assert.doesNotMatch(state, /[1-9] gaps?|no cause yet/);
  assert.match(run(["judge", route, "--cause", "new"]).out, /Judged 0/);
});

test("rules come from the fixed list", () => {
  const { run, events } = project();

  run(["import"], log({ rounds: [round1] }));
  const { id } = events().find((e) => e.outcome === "mistake");
  const r = run(["judge", id, "--cause", "gap", "--rules", "gender-of-nouns"]);

  assert.ok(!r.ok);
  assert.match(r.out, /Unknown rule: gender-of-nouns.*noun-gender/s);
  assert.ok(
    run(["rule", "de", "food-words", "Food vocabulary", "(Brot|Milch|Käse)$"])
      .ok,
  );
  assert.ok(run(["judge", id, "--cause", "gap", "--rules", "food-words"]).ok);
});

test("a decision needs a reason and an exercise that exists, and shows in the index", () => {
  const { run, dir } = project();

  run(["import"], log({ rounds: [round1] }));
  assert.ok(!run(["decide", "de/a1", "--next", "de/a1/food/words-2"]).ok);
  assert.ok(
    !run(["decide", "de/a1", "--next", "de/a1/food/words-9", "--why", "x"]).ok,
  );
  assert.ok(
    run([
      "decide",
      "de/a1",
      "--next",
      "de/a1/food/words-2",
      "--verdict",
      "reinforce",
      "--why",
      "Milch is weak",
    ]).ok,
  );
  assert.match(
    readFileSync(join(dir, "INDEX.tsv"), "utf8"),
    /de\/a1\tactive\tfood\tde\/a1\/food\/words-2\t/,
  );
  // The home page shows the exercise with the latest date
  const dates = [
    ...readFileSync(join(dir, "../courses/de.ts"), "utf8").matchAll(
      /date: "([^"]+)"/g,
    ),
  ].map((match) => match[1]);

  assert.equal(dates[0], "2026-01-02T00:00:00Z");
  assert.ok(dates[1] > dates[0], dates[1]);
});

test("a store works without the app: answers are added as JSON", () => {
  const root = mkdtempSync(join(tmpdir(), "progress-"));

  temp.push(root);
  const dir = join(root, "progress");
  const run = (args, input) =>
    spawnSync("node", [script, ...args, "--dir", dir], {
      input,
      encoding: "utf8",
    });

  assert.equal(run(["brief"]).status, 1, "says it isn't set up");
  assert.equal(run(["init", "--lang", "fr"]).status, 0);
  const r = run(
    ["add", "fr/a1"],
    JSON.stringify([
      { expected: "le pain", answer: "la pain", outcome: "mistake" },
      { expected: "le lait", answer: "le lait", outcome: "correct" },
    ]),
  );

  assert.equal(r.status, 0, r.stderr);
  assert.match(run(["brief", "fr/a1"]).stdout, /1 to check, 1 learning/);
  assert.equal(run(["check"]).status, 0);
});

test("init keeps hand-written files, and check notices edits to generated ones", () => {
  const { run, dir } = project();

  mkdirSync(join(dir, "de/a1"), { recursive: true });
  writeFileSync(join(dir, "de/a1/STATE.md"), "my notes\n");
  run(["init"]);
  run(["import"], log({ rounds: [round1] }));
  run(["init"]);
  assert.equal(
    readFileSync(join(dir, "legacy/de/a1/STATE.md"), "utf8"),
    "my notes\n",
  );
  assert.deepEqual(readdirSync(join(dir, "legacy/de/a1")), ["STATE.md"]);
  assert.ok(run(["check"]).ok);
  writeFileSync(join(dir, "de/a1/STATE.md"), "edited\n");
  assert.ok(!run(["check"]).ok);
});

const right = (at, n) => ({
  type: "round",
  id: `r${n}`,
  round: `x#1.${n}`,
  at,
  route: "x",
  kind: "typing",
  score: [1, 1],
  right: [{ item: "milk", skill: "word:die Milch" }],
});
const wrong = (at, id) => ({
  type: "attempt",
  id,
  at,
  route: "x",
  item: "milk",
  skill: "word:die Milch",
  outcome: "mistake",
  answer: "der Milch",
});
const gap = (attempt, rules) => ({
  type: "judge",
  attempt,
  cause: "gap",
  by: "agent",
  rules,
});

test("solid needs two different days, and a new gap starts over", () => {
  const state = (...events) =>
    skillStates(events).find((s) => s.skill === "word:die Milch");

  assert.equal(
    state(right("2026-05-01T10:00", 1), right("2026-05-01T18:00", 2)).state,
    "learning",
  );
  const solid = state(
    right("2026-05-01T10:00", 1),
    right("2026-05-03T10:00", 2),
  );

  assert.equal(solid.state, "solid");
  assert.equal(solid.due, "2026-05-06");
  const weak = state(
    right("2026-05-01T10:00", 1),
    right("2026-05-03T10:00", 2),
    wrong("2026-05-04T10:00", "a"),
    gap("a"),
  );

  assert.equal(weak.state, "weak");
  assert.equal(weak.due, "2026-05-05");
});

test("choosing from options never makes a skill solid", () => {
  const seen = [right("2026-05-01T10:00", 1), right("2026-05-03T10:00", 2)].map(
    (e) => ({ ...e, kind: "gap-choice" }),
  );

  assert.equal(skillStates(seen)[0].state, "learning");
});

test("a rule stays weak on a day with a mistake, whatever else was right", () => {
  const rules = new Map([
    ["noun-gender", { pattern: rulePattern("^(der|die|das) \\p{Lu}") }],
  ]);
  const state = (...events) =>
    skillStates(events, rules).find((s) => s.skill === "rule:noun-gender")
      .state;
  const day1 = [
    wrong("2026-05-01T10:00", "a"),
    gap("a", ["noun-gender"]),
    right("2026-05-01T11:00", 1),
  ];

  assert.equal(state(...day1), "weak");
  assert.equal(state(...day1, right("2026-05-02T11:00", 2)), "learning");
  assert.equal(
    state(...day1, right("2026-05-02T11:00", 2), right("2026-05-03T11:00", 3)),
    "solid",
  );
});

test("word edges in patterns work next to å and ü", () => {
  assert.ok(rulePattern("\\bså\\b").test("ikke så godt"));
  assert.ok(!rulePattern("\\bså\\b").test("sået"));
});

test("differences are described, not judged", () => {
  assert.equal(difference("Das ist gut", "Das ist gut."), "punctuation only");
  assert.equal(difference("meine Mutter", "Meine Mutter"), "capitals only");
  assert.equal(difference("der Milch", "die Milch"), "der→die");
});

test("answers over several lines and AI reviews are kept", () => {
  const parsed = parseLog(
    log({
      rounds: [
        "Round 1, first try: 0/1 items right\n\n1. 2026-05-01 10:01  Mistake\n   Task:     Prove it\n   Answer:\n      First line\n      Second line\n   Expected: A proof\n   Review:\n      Step 2 is missing",
      ],
    }),
  );
  const [entry] = parsed.rounds[0].entries;

  assert.equal(entry.answer, "First line\nSecond line");
  assert.equal(entry.review, "Step 2 is missing");
});

test("it also runs through a linked skill folder", () => {
  const root = mkdtempSync(join(tmpdir(), "progress-"));

  temp.push(root);
  symlinkSync(dirname(script), join(root, "linked"));
  const r = spawnSync("node", [join(root, "linked/progress.mjs")], {
    encoding: "utf8",
  });

  assert.match(r.stdout, /brief \[course\]/);
});

test("items can be tagged with a rule, but only those in the exercise", () => {
  const { run } = project();
  const tag = (item) => run(["tag", "de/a1/food/words-1", item, "noun-gender"]);

  assert.match(tag("milk").out, /Tagged milk with noun-gender/);
  assert.match(tag("beer").out, /Not in de\/a1\/food\/words-1: beer/);
});

test("nothing is found in an exercise without a file", () => {
  assert.equal(findItem(readContent(undefined), { task: "milk" }), undefined);
});

test("exercise files are read as the app's log shows them", () => {
  const read = (type, exercise) => readContent({ key: "k", [type]: exercise });
  const typing = read("typing", {
    items: [{ id: "a", prompt: "table", answers: ["der Tisch"] }],
  });
  const choice = read("multipleChoice", {
    items: [
      {
        id: "a",
        context: "n is even.",
        prompt: "Which?",
        options: [{ text: "no" }, { text: "yes", correct: true }],
      },
    ],
  });
  const gaps = read("gapChoice", {
    text: "Ich {{a}} hier.\n\nDu {{b}} da.",
    gaps: [
      { id: "a", answer: "bin", options: ["bin", "ist"] },
      { id: "b", prompt: "Which?", answer: "bist", options: ["bin", "bist"] },
    ],
  });

  for (const [content, kind, task, id, expected] of [
    [typing, "typing", "table", "a", "der Tisch"],
    [choice, "multiple-choice", "Which? n is even.", "a", "yes"],
    [gaps, "gap-choice", "Gap 1", "a", "bin"],
    [gaps, "gap-choice", "Which? Du ___ da.", "b", "bist"],
  ]) {
    const item = findItem(content, { task });

    assert.equal(content.kind, kind);
    assert.equal(item?.id, id);
    assert.equal(item.answers[0], expected);
  }
  assert.equal(skillOf("typing", "r", "a", "der Tisch"), "word:der Tisch");
});

const at = (time) => new Date(`2026-05-01T${time}`).toISOString();
const typed = (time, result, itemId, text) => ({
  timestamp: at(time),
  result: `RESULT_${result}`,
  typed: { itemId, ...(text && { text }) },
});
const finished = (time) => ({ timestamp: at(time), finished: {} });
/** What the app copies after the same round as `round1`: no right answers. */
const stored = {
  id: "de.a1.food.words-1",
  attempts: [
    {
      startedAt: at("10:00:00"),
      logs: [
        typed("10:01:05", "FAIL", "milk", "der Milch"),
        typed("10:01:20", "FAIL", "milk", "der Milch"),
        typed("10:02:00", "MISSED", "cheese"),
        finished("10:03:10"),
      ],
    },
  ],
};
const paste = (run, log) => run(["import"], JSON.stringify(log));

test("stored progress gives the same attempts as the text of older versions", () => {
  const text = project();
  const json = project();

  assert.ok(text.run(["import"], log({ rounds: [round1] })).ok);
  const r = paste(json.run, stored);

  assert.ok(r.ok, r.out);
  const attempts = ({ events }) =>
    events()
      .filter((e) => e.type === "attempt")
      .map(({ id, round, ...attempt }) => attempt);

  assert.deepEqual(attempts(json), attempts(text));
  const [a, b] = [text, json].map(({ events }) =>
    events().find((e) => e.type === "round"),
  );

  assert.deepEqual([b.score, b.right], [a.score, a.right]);
  assert.match(paste(json.run, stored).out, /nothing new/);
});

test("a new attempt in stored progress is added on its own, and an empty one adds nothing", () => {
  const { run, events } = project();
  const again = {
    startedAt: at("11:00:00"),
    logs: [finished("11:03:00")],
  };

  paste(run, stored);
  const before = events().length;
  const more = (attempt) =>
    paste(run, { ...stored, attempts: [...stored.attempts, attempt] }).out;

  assert.match(more({ startedAt: at("11:00:00") }), /nothing new/);
  assert.match(more(again), /round 2: 3\/3/);
  assert.equal(events().length, before + 1);
});

test("an attempt that isn't finished claims no right answers", () => {
  const { run, events } = project();
  const [{ startedAt, logs }] = stored.attempts;

  paste(run, {
    ...stored,
    attempts: [{ startedAt, logs: logs.slice(0, 1) }],
  });
  assert.deepEqual(
    events().map((e) => e.type),
    ["attempt"],
  );
});

test("progress that started over is told apart from what was saved before", () => {
  const { run, events } = project();

  // Before the app stored attempts, and after
  run(["import"], log({ rounds: [round1] }));
  const other = {
    ...stored,
    attempts: [
      {
        startedAt: at("12:00:00"),
        logs: [
          typed("12:01:00", "FAIL", "bread", "der Brot"),
          finished("12:02:00"),
        ],
      },
    ],
  };

  for (const log of [stored, other]) {
    const { ok, out } = paste(run, log);

    assert.ok(ok, out);
  }
  assert.equal(events().filter((e) => e.type === "round").length, 3);
});

test("stored progress names its exercise", () => {
  const { run } = project();
  const from = (id) => paste(run, { ...stored, id }).out;

  assert.match(from("de.a1.food.words-2"), /from de\/a1\/food\/words-2/);
  assert.match(from("de.a1.food.gone"), /No exercise has the key/);
  assert.match(from(undefined), /doesn't say which exercise/);
  assert.match(
    run(["import"], JSON.stringify(stored).slice(0, 80)).out,
    /not a complete/,
  );
});

/** Adds an exercise of another type to the project's course. */
function addExercise({ dir }, name, content) {
  const root = dirname(dir);
  const course = join(root, "courses/de.ts");

  writeFileSync(
    join(root, `content/de/a1/food/${name}.json`),
    JSON.stringify({ key: name, ...content }),
  );
  writeFileSync(
    course,
    readFileSync(course, "utf8").replace(
      "exercises: [",
      `exercises: [{ title: "${name}", route: "de/a1/food/${name}" },`,
    ),
  );
}

test("what has no answers is saved as an activity", () => {
  const p = project();

  addExercise(p, "lesson", { explanation: { markdown: "x" } });
  addExercise(p, "talk", { audio: { audio: "x" } });
  addExercise(p, "novel", { book: { book: "x" } });
  const send = (id, ...logs) =>
    paste(p.run, { id, attempts: [{ startedAt: at("09:00:00"), logs }] });

  send("lesson", finished("10:00:00"));
  send("talk", finished("10:01:00"));
  send(
    "novel",
    {
      timestamp: at("10:02:00"),
      bookPlace: { cfi: "x", page: 12, pages: 96, chapter: "Meetings" },
    },
    finished("10:03:00"),
  );
  assert.deepEqual(
    p.events().map(({ what, detail }) => [what, detail]),
    [
      ["marked as read", undefined],
      ["listened to the end", undefined],
      ["read up to", "page 12 of 96 · Meetings"],
    ],
  );
});

/** A submission that fails a test, then one that's accepted. */
const code = "for x in range(3):\n    if x:\n\n        print(x)  # Answer: 1";
const submissions = {
  id: "sum",
  attempts: [
    {
      startedAt: at("10:00:00"),
      logs: [
        {
          timestamp: at("10:00:20"),
          result: "RESULT_FAIL",
          submission: {
            code,
            tests: [
              { id: "example", verdict: "TEST_VERDICT_ACCEPTED", memoryKb: 9 },
              {
                id: "large",
                verdict: "TEST_VERDICT_TIME_LIMIT",
                timeMs: 5000,
              },
            ],
          },
        },
        finished("10:00:20"),
      ],
    },
    {
      startedAt: at("10:01:00"),
      logs: [
        {
          timestamp: at("10:01:20"),
          result: "RESULT_SUBMITTED",
          submission: {
            code: "print(1)",
            tests: [
              { id: "example", verdict: "TEST_VERDICT_ACCEPTED" },
              { id: "large", verdict: "TEST_VERDICT_ACCEPTED", timeMs: 4 },
            ],
          },
        },
        finished("10:01:20"),
      ],
    },
  ],
};

test("submissions are saved with their code, and only a failed one waits for a cause", () => {
  const p = project();
  const { run, events } = p;

  addExercise(p, "sum", {
    coding: { problem: "P", tests: [{ id: "example" }, { id: "large" }] },
  });
  const { ok, out } = paste(run, submissions);

  assert.ok(ok, out);
  assert.match(out, /1 of 2 tests, time limit on large/);
  assert.match(out, /example · accepted · 0 ms · 9 KB/);
  assert.match(out, / 4\| {9}print\(x\)/);
  const [failed, accepted] = events().filter((e) => e.type === "attempt");

  assert.deepEqual([failed.code, accepted.code], [code, "print(1)"]);
  assert.deepEqual([failed.outcome, accepted.outcome], ["mistake", "correct"]);
  assert.doesNotMatch(run(["pending", "de/a1"]).out, /print\(1\)/);
  assert.deepEqual(
    events()
      .filter((e) => e.type === "round")
      .map((e) => e.score),
    [
      [0, 1],
      [1, 1],
    ],
  );
  assert.equal(failed.skill, "item:de/a1/food/sum#solution");
  assert.equal(run(["judge", failed.id, "--cause", "gap"]).ok, true);
  assert.match(
    run(["history", "de/a1", "sum"]).out,
    /correct · .*2 of 2 tests/,
  );
  assert.match(paste(run, submissions).out, /nothing new/);
});
