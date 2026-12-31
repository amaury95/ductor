#!/usr/bin/env node
// Learning progress as an event log. Facts are appended to progress/<lang>/<level>/events.jsonl;
// every summary (STATE.md, INDEX.tsv) is calculated from them. No dependencies; Node 22.18+
// (it imports the course data, which is TypeScript). Usage: see SKILL.md, or run without arguments.
import { createHash } from "node:crypto";
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const here = dirname(fileURLToPath(import.meta.url));

export const CAUSES = ["gap", "spelling", "typo", "valid", "new", "unsure"];
const TOPIC_STATUSES = ["todo", "in-progress", "mastered", "skipped"];
const VERDICTS = ["advance", "reinforce", "repeat", "read"];
const CLAIMS = ["weak", "check", "solid"];
/** Choosing from options or grading yourself proves less than typing the answer, so it never makes a skill solid. */
const RECOGNITION = new Set([
  "concept-cards",
  "multiple-choice",
  "gap-choice",
  "gap-bank",
]);
/** Days until the next review, by how many different days in a row the skill was right. */
const REVIEW_DAYS = [1, 3, 7, 16, 35];
/** Right first time on this many different days since the last mistake. */
const SOLID_DAYS = 2;

class UserError extends Error {}
const fail = (message) => {
  throw new UserError(message);
};
const hash = (...parts) =>
  createHash("sha1").update(JSON.stringify(parts)).digest("hex").slice(0, 10);
const oneLine = (text) => String(text).replace(/\s+/g, " ").trim();
const day = (at) => at.slice(0, 10);
const addDays = (date, days) => {
  const next = new Date(`${date}T12:00:00Z`);

  next.setUTCDate(next.getUTCDate() + days);

  return next.toISOString().slice(0, 10);
};
/** Local time to the minute, as the app's logs give it. */
const nowLocal = () => {
  const d = new Date();

  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

// ---------------------------------------------------------------------------
// What the app's "Copy log" gives

const ACTIVITY =
  "Viewed|Marked as read|Marked as unread|Listened to the end|Read up to|Plan saved|Tried it for real|Reviewed";
const ENTRY = new RegExp(
  `^(?:\\d+\\.\\s+)?(\\d{4}-\\d\\d-\\d\\d) (\\d\\d:\\d\\d)\\s+(Correct|Mistake|Passed|${ACTIVITY})(?::\\s*(.*))?$`,
);

/** Chats may put a whole log on one line: give its known parts their own lines again. */
function unflatten(text) {
  return text
    .replace(
      new RegExp(
        `\\s+(?:\\d+\\.\\s+)?(\\d{4}-\\d\\d-\\d\\d \\d\\d:\\d\\d\\s+(?:Correct|Mistake|Passed|${ACTIVITY}))`,
        "g",
      ),
      "\n$1",
    )
    .replace(
      /\s+(?=(?:Exercise|Course|Exported|Task|Answer|Expected|Review):)/g,
      "\n",
    )
    .replace(/\s+(?=Round \d+(?:,|\s*-{3}))/g, "\n")
    .replace(/(items right)\s+/g, "$1\n")
    .replace(/\s+(?=(?:Summary|Activity)\s)/g, "\n")
    .replace(/\s+(?=No mistakes\.)/g, "\n");
}

/** Local time, as the text logs give it, to the second. */
const local = (date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19);

/** A verdict in words, such as "time limit". */
const words = (name = "") =>
  name
    .replace(/^TEST_VERDICT_/, "")
    .toLowerCase()
    .replaceAll("_", " ");

const RESULTS = {
  RESULT_FAIL: "Mistake",
  RESULT_MISSED: "Passed",
  RESULT_SUBMITTED: "Correct",
};

/** A log as an attempt at an item, or nothing if it wasn't graded. */
function graded({ timestamp, result, typed, chosen, recalled, submission }) {
  const outcome = RESULTS[result];
  const { itemId, text, option } = typed ?? chosen ?? recalled ?? {};
  const answer = text ?? option;
  const at = local(new Date(timestamp)).slice(0, 16);

  if (!outcome) return undefined;
  if (submission)
    return {
      at,
      outcome,
      id: "solution",
      code: submission.code ?? "",
      tests: (submission.tests ?? []).map(({ verdict, timeMs, ...test }) => ({
        ...test,
        verdict: words(verdict),
        timeMs: timeMs ?? 0,
      })),
    };

  return {
    at,
    outcome,
    id: itemId,
    ...(answer && { answer: oneLine(answer) }),
  };
}

/** A log as something the learner did that has no grade. */
function done({ timestamp, letterViewed, bookPlace, finished }) {
  const at = local(new Date(timestamp)).slice(0, 16);

  if (letterViewed)
    return { at, outcome: "Viewed", detail: letterViewed.letter };
  if (bookPlace) {
    const { page, pages, chapter } = bookPlace;

    return {
      at,
      outcome: "Read up to",
      detail: `page ${page} of ${pages}${chapter ? ` · ${chapter}` : ""}`,
    };
  }

  // What was finished depends on the exercise: see FINISHED
  return finished && { at, outcome: "Finished" };
}

/**
 * What "Copy log" gives, in the form of a parsed log. It leaves out drafts, and right answers
 * except submitted work: in a finished attempt, every item that isn't listed was right.
 */
function fromStored({ id, attempts = [] }) {
  const logs = attempts.flatMap((attempt) => attempt.logs ?? []);

  if (!id) fail("This log doesn't say which exercise it's from.");
  if (!logs.length) fail("Nothing has been recorded in this log yet.");

  return {
    key: id,
    // Tells these attempts from those before the learner's progress was reset
    history: attempts[0].startedAt,
    // The last thing done, so that the same log is always the same
    exported: local(new Date(logs.at(-1).timestamp)),
    truncated: false,
    activity: logs.map(done).filter(Boolean),
    rounds: attempts.map(({ logs = [] }, i) => ({
      n: i + 1,
      at: logs.length
        ? local(new Date(logs.at(-1).timestamp)).slice(0, 16)
        : undefined,
      finished: logs.some((log) => log.finished),
      entries: logs.map(graded).filter(Boolean),
    })),
  };
}

/** The first line of a log. The app was called Language Builder before. */
const logHeading = /(?:Ductor|Language Builder) exercise log/;

/**
 * A copied log: the JSON the app stores, or the text that older versions of the app copied.
 * In the text, indentation, numbering and underlines are optional: chat apps remove them.
 */
export function parseLog(input) {
  if (!logHeading.test(input)) {
    const json = input.slice(input.indexOf("{"), input.lastIndexOf("}") + 1);
    let stored;

    try {
      stored = JSON.parse(json);
    } catch {
      fail(
        "This is not a complete exercise log. Ask the learner to press Copy log again and paste all of it.",
      );
    }

    return fromStored(stored);
  }
  let text = input.replace(/\r/g, "");
  const headings = [...text.matchAll(new RegExp(logHeading, "g"))];

  text = text.slice(headings[0].index);
  if (headings.length > 1)
    fail("There are several logs in this text. Import them one at a time.");
  if (text.trim().split("\n").length < 4) text = unflatten(text);

  const log = {
    title: "",
    course: "",
    exported: "",
    truncated: false,
    rounds: [],
    activity: [],
  };
  let round;
  let entry;
  let field;

  for (const raw of text.split("\n").slice(1)) {
    const line = raw.trim();
    let m;

    if (/^[-=]{3,}$/.test(line)) continue;
    if ((m = line.match(/^Exercise:\s*(.*)$/)) && !round && !entry)
      log.title = m[1];
    else if ((m = line.match(/^Course:\s*(.*)$/)) && !round && !entry)
      log.course = m[1];
    else if (
      (m = line.match(/^Exported:\s*(\d{4}-\d\d-\d\d) (\d\d:\d\d)/)) &&
      !round &&
      !entry
    )
      log.exported = `${m[1]}T${m[2]}`;
    else if (/^\d+ earlier attempts? (is|are) not listed/.test(line))
      log.truncated = true;
    else if (
      (m = line.match(
        /^Round (\d+)(?:, first try: (\d+)\/(\d+) items right)?\s*(No mistakes\.)?$/,
      ))
    ) {
      round = {
        n: Number(m[1]),
        score: m[2] ? [Number(m[2]), Number(m[3])] : undefined,
        entries: [],
      };
      log.rounds.push(round);
      entry = field = undefined;
    } else if ((m = line.match(ENTRY))) {
      entry = { at: `${m[1]}T${m[2]}`, outcome: m[3], detail: m[4] };
      field = undefined;
      if (/^(Correct|Mistake|Passed)$/.test(m[3])) {
        if (!round)
          fail(`An attempt comes before any "Round" heading: ${line}`);
        round.entries.push(entry);
      } else log.activity.push(entry);
    } else if (
      entry &&
      (m = line.match(/^(Task|Answer|Expected|Review):\s*(.*)$/))
    ) {
      field = m[1].toLowerCase();
      entry[field] = m[2];
    } else if (entry && field && line)
      entry[field] = `${entry[field]}\n${line}`.trim();
  }
  if (!log.title || !log.exported)
    fail("The log has no Exercise or Exported line. Ask for the complete log.");

  return log;
}

// ---------------------------------------------------------------------------
// Course data and exercise content

/** An exercise file as { key, kind, items }, with each item's prompt and answers as the app's log shows them. */
export function readContent(file) {
  if (!file) return undefined;
  const [type] = Object.keys(file).filter((field) => field !== "key");

  // One item: the whole problem
  if (type === "coding")
    return {
      key: file.key,
      kind: type,
      items: [{ id: "solution" }],
    };
  const exercise = file[type];
  const line = (id) =>
    exercise.text
      .split("\n")
      .find((l) => l.includes(`{{${id}}}`))
      ?.replace(/\{\{.*?\}\}/g, "___");

  if (type === "letters")
    return {
      key: file.key,
      kind: type,
      items: exercise.letters.map(({ upper, lower, name }) => ({
        id: upper,
        prompt: `${upper}${lower} (${name})`,
      })),
    };
  const items = exercise.gaps
    ? exercise.gaps.map(({ id, prompt, answer }, i) => ({
        id,
        prompt: prompt ? `${prompt} ${line(id)}` : `Gap ${i + 1}`,
        answers: [answer],
      }))
    : type === "multipleChoice"
      ? exercise.items.map(({ id, prompt, context, options }) => ({
          id,
          prompt: [prompt, context].filter(Boolean).join(" "),
          answers: [options.find((option) => option.correct).text],
        }))
      : (exercise.items ??
        exercise.cards?.map((card) => ({ ...card, answers: [card.answer] })) ??
        []);

  return {
    key: file.key,
    kind: type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
    items,
  };
}

const LANGUAGE_KINDS = new Set([
  "concept-cards",
  "typing",
  "gap-choice",
  "gap-bank",
]);

/** The same answer is the same skill in every exercise; anything longer than a phrase is its own item. */
export function skillOf(kind, route, itemId, expected) {
  const answer =
    expected &&
    oneLine(expected)
      .normalize("NFC")
      .replace(/[.!?,;:]+$/, "");

  if (!answer || answer.length > 80 || (kind && !LANGUAGE_KINDS.has(kind)))
    return `item:${route}#${itemId}`;

  return `${answer.split(" ").length <= 3 ? "word" : "phrase"}:${answer}`;
}

export function findItem(content, entry) {
  if (entry.id !== undefined)
    return content?.items.find((item) => item.id === entry.id);
  const prompt = entry.task && oneLine(entry.task);
  const expected = entry.expected && oneLine(entry.expected);
  const all = (content?.items ?? []).map((item) => {
    const expected = item.answers?.[0];

    return {
      item,
      prompt: item.prompt && oneLine(item.prompt),
      expected: expected && oneLine(expected),
    };
  });
  const byPrompt = all.filter(
    (i) => i.prompt === prompt || i.item.id === prompt,
  );

  if (byPrompt.length === 1) return byPrompt[0].item;
  const both = byPrompt.filter((i) => i.expected === expected);

  return both.length === 1 ? both[0].item : undefined;
}

/** A rule's pattern. In JavaScript \b treats å or ü as the end of a word, so it's replaced. */
export function rulePattern(source, where = "the pattern") {
  const edge = "(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))";

  try {
    return new RegExp(source.replaceAll("\\b", edge), "u");
  } catch (error) {
    return fail(`${where}: ${error.message}`);
  }
}

/** `de` for `de-extra`: the courses of one language share its rules and words. */
const baseOf = (lang) => lang.split("-")[0];

class Store {
  constructor(dir) {
    this.dir = resolve(dir);
    const config = join(this.dir, "config.json");

    if (!existsSync(config))
      fail(`${this.dir} isn't set up yet. Run: progress.mjs init --dir ${dir}`);
    this.config = JSON.parse(readFileSync(config, "utf8"));
  }

  async courses() {
    if (!this.config.courseData) return {};
    if (!this.loaded) {
      const path = resolve(this.dir, this.config.courseData);

      if (!existsSync(path))
        fail(`Course data not found: ${path} (see config.json)`);
      this.loaded = (await import(pathToFileURL(path).href)).courses;
    }

    return this.loaded;
  }

  /** Every exercise with its place in the course. */
  async exercises() {
    const all = [];

    for (const [lang, levels] of Object.entries(await this.courses()))
      for (const level of levels)
        for (const topic of level.topics)
          for (const e of topic.exercises)
            all.push({
              course: `${lang}/${level.id}`,
              topic: topic.id,
              route: e.route,
              title: e.title,
              label: `${level.code ?? level.id.toUpperCase()} ${level.title}, ${topic.title}`,
            });

    return all;
  }

  content(route) {
    if (!this.config.content) return undefined;
    const path = join(resolve(this.dir, this.config.content), `${route}.json`);

    return existsSync(path)
      ? readContent(JSON.parse(readFileSync(path, "utf8")))
      : undefined;
  }

  file(course) {
    if (!/^[a-z0-9_-]+\/[a-z0-9_-]+$/i.test(course ?? ""))
      fail(`A course is <lang>/<level>, such as de/a1. Got: ${course}`);

    return join(this.dir, course, "events.jsonl");
  }

  events(course) {
    const file = this.file(course);

    if (!existsSync(file)) return [];

    return readFileSync(file, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line, i) => {
        try {
          return JSON.parse(line);
        } catch {
          return fail(
            `${file}:${i + 1} is not valid JSON. Repair that line first.`,
          );
        }
      });
  }

  append(course, events) {
    if (!events.length) return;
    const file = this.file(course);

    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, events.map((e) => `${JSON.stringify(e)}\n`).join(""));
  }

  /** The courses with events, optionally of one language. */
  tracked(lang) {
    const found = [];

    for (const l of readdirSync(this.dir, { withFileTypes: true }))
      if (l.isDirectory() && (!lang || baseOf(l.name) === baseOf(lang)))
        for (const c of readdirSync(join(this.dir, l.name), {
          withFileTypes: true,
        }))
          if (
            c.isDirectory() &&
            existsSync(join(this.dir, l.name, c.name, "events.jsonl"))
          )
            found.push(`${l.name}/${c.name}`);

    return found.sort();
  }

  rules(lang) {
    const file = join(this.dir, baseOf(lang), "rules.tsv");

    if (!existsSync(file)) return new Map();

    return new Map(
      readFileSync(file, "utf8")
        .split("\n")
        .slice(1)
        .filter(Boolean)
        .map((line) => {
          const [id, description, pattern] = line.split("\t");

          return [
            id,
            {
              description,
              pattern: pattern
                ? rulePattern(pattern, `${lang}/rules.tsv, ${id}`)
                : undefined,
            },
          ];
        }),
    );
  }

  checkRules(lang, names) {
    const known = this.rules(lang);
    const unknown = names.filter((name) => !known.has(name));

    if (unknown.length)
      fail(
        `Unknown rule: ${unknown.join(", ")}. Use one of: ${[...known.keys()].join(", ") || "(none yet)"}. ` +
          `If none fits, add it: progress.mjs rule ${lang} <id> "<what it covers>" "<pattern>"`,
      );
  }
}

// ---------------------------------------------------------------------------
// Importing

/** What finishing means, for the types without answers. */
const FINISHED = {
  explanation: "Marked as read",
  audio: "Listened to the end",
};

/** The types without answers, which have no rounds. */
const UNGRADED = new Set(["letters", "explanation", "audio", "book"]);

/** The events a log adds: its attempts, one result per round, and other activity. */
export function logEvents(log, exercise, content, existing, history = 1) {
  const { route } = exercise;
  const total = new Set(content?.items.map((i) => i.id)).size;
  const known = new Map(existing.filter((e) => e.id).map((e) => [e.id, e]));
  const added = [];
  const warnings = [];
  const add = (event) => {
    if (!known.has(event.id)) {
      known.set(event.id, event);
      added.push(event);
    }
  };
  const seen = new Map();

  for (const { at, outcome, detail: about } of log.activity) {
    const what = outcome === "Finished" ? FINISHED[content?.kind] : outcome;

    if (!what) continue;
    const detail =
      content?.items.find((item) => item.id === about)?.prompt ?? about;
    const base = hash(route, history, at, what, detail ?? "");

    add({
      type: "activity",
      id: base,
      at,
      route,
      what: what.toLowerCase(),
      ...(detail && { detail }),
    });
  }

  for (const [index, round] of log.rounds.entries()) {
    if (UNGRADED.has(content?.kind)) break;
    const roundId = `${route}#${history}.${round.n}`;
    const attempts = round.entries.map((entry) => {
      const item = content && findItem(content, entry);
      const itemId = item?.id ?? `?${entry.id ?? oneLine(entry.task ?? "")}`;

      if (content && !item)
        warnings.push(
          `Not in the exercise's content any more: "${entry.task ?? entry.id}"`,
        );
      const base = hash(
        route,
        history,
        itemId,
        entry.at,
        entry.outcome,
        entry.code ?? entry.answer ?? "",
      );
      const copy = (seen.get(base) ?? 0) + 1;

      seen.set(base, copy);
      const expected = entry.expected ?? (item && item.answers?.[0]);

      return {
        type: "attempt",
        id: copy > 1 ? `${base}-${copy}` : base,
        at: entry.at,
        route,
        round: roundId,
        item: itemId,
        skill: skillOf(content?.kind, route, itemId, expected),
        outcome: { Correct: "correct", Mistake: "mistake", Passed: "pass" }[
          entry.outcome
        ],
        prompt: entry.task ?? item?.prompt ?? itemId,
        ...(expected && { expected }),
        ...(entry.answer !== undefined && { answer: entry.answer }),
        ...(entry.review && { review: entry.review }),
        ...(entry.tests && {
          tests: entry.tests,
          code: entry.code,
        }),
      };
    });

    // The same round exported twice must contain the same attempts. If neither export contains
    // the other, the app's progress was reset and its round numbers started over.
    const before = existing
      .filter((e) => e.type === "attempt" && e.round === roundId)
      .map((e) => e.id);
    const ids = new Set(attempts.map((a) => a.id));
    const old = new Set(before);
    const previous = existing
      .filter((e) => e.type === "round" && e.round === roundId)
      .at(-1);

    if (
      !log.truncated &&
      before.some((id) => !ids.has(id)) &&
      [...ids].some((id) => !old.has(id))
    )
      fail(
        `Round ${round.n} of ${route} differs from the one already saved. If the learner's progress in the app ` +
          `was reset, import again with --history ${Number(history) + 1 || 2}. Otherwise check that the log is complete.`,
      );
    attempts.forEach(add);
    const missed = [
      ...new Set(
        attempts.filter((a) => a.outcome !== "correct").map((a) => a.item),
      ),
    ];
    const score =
      round.score ??
      (round.finished && total > 0
        ? [total - missed.filter((id) => !id.startsWith("?")).length, total]
        : undefined);

    if (!score || (previous && previous.exported >= log.exported)) continue;

    const [right, tried] = score;
    // Right answers aren't listed in the log, except submitted work. They're certain only when every item came up
    // and every listed one is still in the content.
    const complete =
      total > 0 && tried === total && !missed.some((id) => id.startsWith("?"));
    const at =
      round.at ??
      attempts.at(-1)?.at ??
      (index === log.rounds.length - 1
        ? log.exported
        : (log.rounds[index + 1].entries[0]?.at ?? log.exported));

    if (total && !complete && !log.truncated)
      warnings.push(
        `Round ${round.n} covers ${tried} of ${total} items, so its right answers can't be told apart; only the score is saved.`,
      );
    const rightItems = complete
      ? content.items
          .filter((i) => !attempts.some((a) => a.item === i.id))
          .map((i) => ({
            item: i.id,
            skill: skillOf(content.kind, route, i.id, i.answers?.[0]),
          }))
      : [];

    const event = {
      type: "round",
      id: hash(roundId, log.exported, score, missed),
      round: roundId,
      at,
      exported: log.exported,
      route,
      kind: content?.kind,
      score: [right, tried],
      right: rightItems,
    };

    if (
      !previous ||
      JSON.stringify([previous.score, previous.right]) !==
        JSON.stringify([event.score, event.right])
    )
      add(event);
  }

  return { added, warnings };
}

async function resolveExercise(store, log, route) {
  const all = await store.exercises();

  if (route)
    return (
      all.find((e) => e.route === route) ??
      fail(`No such exercise in the course data: ${route}`)
    );
  if (log.key)
    return (
      all.find((e) => store.content(e.route)?.key === log.key) ??
      fail(
        `No exercise has the key ${log.key}. Its file may be missing: pass --route.`,
      )
    );
  let found = all.filter(
    (e) => e.title === log.title && (!log.course || e.label === log.course),
  );

  // Without a title the app shows the content key
  if (!found.length && /^[\w.-]+$/.test(log.title))
    found = all.filter((e) => store.content(e.route)?.key === log.title);
  if (found.length > 1) {
    // Same title and course name in two languages: the prompts decide
    const tasks = log.rounds.flatMap((r) => r.entries);
    const matching = found.filter(
      (e) =>
        tasks.length && tasks.every((t) => findItem(store.content(e.route), t)),
    );

    if (matching.length === 1) found = matching;
  }
  if (found.length === 1) return found[0];

  return fail(
    found.length
      ? `Several exercises match "${log.title}". Pass --route: ${found.map((e) => e.route).join(", ")}`
      : `No exercise is called "${log.title}" (${log.course || "no course line"}). It may have been renamed: pass --route <route>.`,
  );
}

// ---------------------------------------------------------------------------
// Calculating

/** The deciding judgement per attempt: the learner's word beats the agent's, then the newest wins. */
export function judgements(events) {
  const result = new Map();

  for (const e of events)
    if (
      e.type === "judge" &&
      !(result.get(e.attempt)?.by === "learner" && e.by !== "learner")
    )
      result.set(e.attempt, e);

  return result;
}

/** The current result of each round (a later export of the same round replaces the earlier one). */
export function currentRounds(events) {
  const rounds = new Map();

  for (const e of events) if (e.type === "round") rounds.set(e.round, e);

  return [...rounds.values()];
}

/** What the learner wrote, in one line. For code: how its tests went. */
function written({ answer, tests }) {
  if (!tests) return answer;
  const failed = tests.filter((t) => t.verdict !== "accepted");

  return [
    `${tests.length - failed.length} of ${tests.length} tests`,
    ...failed.map((t) => `${t.verdict} on ${t.id}`),
  ].join(", ");
}

/** Submitted code and what each test used, or nothing for other attempts. */
const submission = ({ tests, code }) =>
  tests
    ? [
        "",
        ...tests.map((t) =>
          [
            `      ${t.id}`,
            t.verdict,
            `${t.timeMs} ms`,
            ...(t.memoryKb === undefined ? [] : [`${t.memoryKb} KB`]),
            ...(t.detail ? [t.detail] : []),
          ].join(" · "),
        ),
        ...code.split("\n").map((line, i) => `      ${i + 1}| ${line}`),
      ].join("\n")
    : "";

export function skillStates(events, rules = new Map()) {
  const judged = judgements(events);
  const evidence = new Map();
  const note = (skill, at, kind, extra = {}) => {
    if (!evidence.has(skill)) evidence.set(skill, []);
    evidence.get(skill).push({ at, kind, ...extra });
  };
  const tags = new Map();

  for (const e of events)
    if (e.type === "tag")
      for (const item of e.items) tags.set(`${e.route}#${item}`, e.rules);
  // The rules a right answer proves: tagged by hand, or found by the rule's pattern
  const rulesOf = (route, item, skill, named = []) => {
    const answer = skill.replace(/^(word|phrase):/, "");

    return new Set([
      ...named,
      ...(tags.get(`${route}#${item}`) ?? tags.get(`${route}#*`) ?? []),
      ...[...rules]
        .filter(
          ([, rule]) =>
            !skill.startsWith("item:") && rule.pattern?.test(answer),
        )
        .map(([id]) => id),
    ]);
  };

  const attempts = [
    ...new Map(
      events.filter((e) => e.type === "attempt").map((e) => [e.id, e]),
    ).values(),
  ];

  for (const a of attempts) {
    const j = judged.get(a.id);

    if (a.outcome === "correct") {
      // From `add`, or accepted code
      note(a.skill, a.at, a.recognition ? "seen" : "right");
      for (const rule of rulesOf(a.route, a.item, a.skill, a.rules))
        note(`rule:${rule}`, a.at, a.recognition ? "seen" : "right");
      continue;
    }
    // Not knowing the answer is a gap without any judgement
    const cause = j?.cause ?? (a.outcome === "pass" ? "gap" : undefined);
    const kind =
      cause === "gap"
        ? "gap"
        : cause === "valid"
          ? "right"
          : cause === "typo" || cause === "new"
            ? undefined
            : "doubt";
    const extra = { answer: written(a), attempt: a.id, cause };

    if (kind) note(a.skill, a.at, kind, extra);
    // A rule is only blamed when the judgement names it
    for (const rule of j?.rules ?? [])
      if (kind) note(`rule:${rule}`, a.at, kind, extra);
  }
  for (const r of currentRounds(events))
    for (const { item, skill } of r.right) {
      const kind = RECOGNITION.has(r.kind) ? "seen" : "right";

      note(skill, r.at, kind);
      for (const rule of rulesOf(r.route, item, skill))
        note(`rule:${rule}`, r.at, kind);
    }
  for (const e of events)
    if (e.type === "claim")
      note(
        e.skill,
        e.at,
        { weak: "gap", check: "doubt", solid: "solid" }[e.state],
        { claim: true },
      );

  const order = { gap: 0, doubt: 1, seen: 2, right: 3, solid: 4 };
  const states = [];

  for (const [skill, list] of evidence) {
    list.sort(
      (a, b) => a.at.localeCompare(b.at) || order[a.kind] - order[b.kind],
    );
    let days = new Set();
    let state = "learning";
    let solid = false;

    for (const e of list) {
      if (e.kind === "gap") {
        days = new Set();
        solid = false;
        state = "weak";
      } else if (e.kind === "doubt") {
        if (state !== "weak") state = "check";
      } else if (e.kind === "solid") {
        solid = true;
        state = "solid";
      } else if (e.kind === "right") {
        days.add(day(e.at));
        state = solid || days.size >= SOLID_DAYS ? "solid" : "learning";
      }
    }
    // A rule covers many words, so a right answer doesn't cancel a mistake made the same day:
    // it counts days without any mistake
    if (skill.startsWith("rule:")) {
      const byDay = Map.groupBy(list, (e) => day(e.at));

      days = new Set();
      state = "learning";
      solid = false;
      for (const [date, found] of byDay) {
        const has = (kind) => found.some((e) => e.kind === kind);

        if (has("gap")) {
          days = new Set();
          solid = false;
          state = "weak";
        } else if (has("solid")) {
          solid = true;
          state = "solid";
        } else if (has("right")) {
          days.add(date);
          state = solid || days.size >= SOLID_DAYS ? "solid" : "learning";
        } else if (has("doubt") && state !== "weak") state = "check";
      }
    }
    const last = day(list.at(-1).at);
    const step = Math.min(
      Math.max(days.size, solid ? SOLID_DAYS : 0),
      REVIEW_DAYS.length,
    );
    const wrong = list.filter((e) => e.kind === "gap" || e.kind === "doubt");

    states.push({
      skill,
      state,
      gaps: list.filter((e) => e.kind === "gap").length,
      doubts: list.filter((e) => e.kind === "doubt").length,
      days: days.size,
      last,
      due: addDays(
        last,
        state === "weak" || state === "check" || !step
          ? 1
          : REVIEW_DAYS[step - 1],
      ),
      right: list.filter((e) => e.kind === "right").length,
      wrong: [...new Set(wrong.map((e) => e.answer).filter(Boolean))].slice(-3),
    });
  }

  return states;
}

/** What differs, as a fact. It's not a cause: a one-letter slip can still be a gap. */
export function difference(answer, expected) {
  if (!answer) return "no answer";
  if (!expected) return "";
  const a = oneLine(answer).normalize("NFC");
  const b = oneLine(expected).normalize("NFC");
  const plain = (s) => s.replace(/[.,!?;:]/g, "");

  if (plain(a) === plain(b)) return "punctuation only";
  if (plain(a).toLowerCase() === plain(b).toLowerCase()) return "capitals only";
  const x = a.split(" ");
  const y = b.split(" ");
  const words =
    x.length === y.length
      ? x.flatMap((w, i) => (w === y[i] ? [] : [`${w}→${y[i]}`]))
      : [];

  return words.length && words.length <= 2 ? words.join(", ") : "";
}

function pending(events) {
  const judged = judgements(events);

  return events.filter(
    (e) => e.type === "attempt" && e.outcome === "mistake" && !judged.has(e.id),
  );
}

async function summary(store, course) {
  const [lang] = course.split("/");
  const own = store.events(course);
  // The same word or rule may appear in several courses of a language
  const all = store.tracked(lang).flatMap((c) => store.events(c));
  const rules = store.rules(lang);
  const inCourse = new Set(skillStates(own, rules).map((s) => s.skill));
  const skills = skillStates(all, rules).filter((s) => inCourse.has(s.skill));
  const decisions = own.filter((e) => e.type === "decision");
  const topicOf = new Map(
    (await store.exercises()).map((e) => [e.route, e.topic]),
  );
  const topicFor = (route) => topicOf.get(route) ?? route.split("/")[2] ?? "-";
  const results = [
    ...currentRounds(own),
    ...own.filter((e) => e.type === "result" && e.score),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const topics = new Map();
  const topic = (id) =>
    topics.get(id) ?? topics.set(id, { id, status: "in-progress" }).get(id);
  const order = ((await store.courses())[lang] ?? [])
    .filter((l) => `${lang}/${l.id}` === course)
    .flatMap((l) => l.topics.map((t) => t.id));

  for (const r of results) topic(topicFor(r.route)).score = r;
  for (const a of own) if (a.type === "attempt") topic(topicFor(a.route));
  for (const d of decisions)
    if (d.topicStatus) topic(d.topic).status = d.topicStatus;
  const weakIn = new Map();
  const states = new Map(skills.map((s) => [s.skill, s]));
  const pairs = new Set();

  for (const a of own)
    if (a.type === "attempt" && states.get(a.skill)?.state === "weak")
      pairs.add(`${topicFor(a.route)}\t${a.skill}`);
  for (const p of pairs)
    weakIn.set(p.split("\t")[0], (weakIn.get(p.split("\t")[0]) ?? 0) + 1);
  const position = (id) =>
    order.includes(id) ? order.indexOf(id) : order.length;
  const next = decisions.filter((d) => d.next).at(-1);

  return {
    course,
    skills,
    results,
    decisions,
    next: next?.next ?? "-",
    nextWhy: next,
    status:
      decisions.filter((d) => d.courseStatus).at(-1)?.courseStatus ?? "active",
    topic:
      next && next.next !== "-"
        ? topicFor(next.next)
        : results.length
          ? topicFor(results.at(-1).route)
          : "-",
    topics: [...topics.values()]
      .map((t) => ({ ...t, weak: weakIn.get(t.id) ?? 0 }))
      .sort((a, b) => position(a.id) - position(b.id)),
    pending: pending(own),
    // Judging an old mistake isn't new evidence
    updated:
      own
        .filter((e) => e.type !== "judge" && e.type !== "tag")
        .map((e) => day(e.exported ?? e.at ?? ""))
        .sort()
        .at(-1) ?? "-",
    judged: judgements(own),
    attempts: own.filter((e) => e.type === "attempt"),
  };
}

const quote = (list) =>
  list.map((x) => `\`${oneLine(x).slice(0, 60)}\``).join(", ");

function limited(title, list, max, format, empty) {
  const lines = [
    "",
    `## ${title}${list.length > max ? ` (${max} of ${list.length})` : ""}`,
  ];

  return [
    ...lines,
    ...(list.length ? list.slice(0, max).map(format) : [empty]),
  ];
}

function render(s, rules) {
  const isRule = (x) => x.skill.startsWith("rule:");
  const rank = (a, b) =>
    b.last.localeCompare(a.last) ||
    b.gaps - a.gaps ||
    a.skill.localeCompare(b.skill);
  const weak = s.skills
    .filter((x) => x.state === "weak" && !isRule(x))
    .sort(rank);
  const check = s.skills
    .filter((x) => x.state === "check" && !isRule(x))
    .sort(rank);
  const review = s.skills
    .filter(
      (x) =>
        (x.state === "learning" || x.state === "solid") &&
        x.gaps > 0 &&
        !isRule(x),
    )
    .sort((a, b) => a.due.localeCompare(b.due) || b.gaps - a.gaps);
  const count = (state) =>
    s.skills.filter((x) => x.state === state && !isRule(x)).length;
  const confused = new Map();

  for (const a of s.attempts) {
    const j = s.judged.get(a.id);

    if (j?.confusedWith) {
      const key = `${a.skill.replace(/^\w+:/, "")} ↔ ${j.confusedWith}`;

      confused.set(key, (confused.get(key) ?? 0) + 1);
    }
  }
  const line = (x) =>
    `- ${x.skill} · ${x.gaps} ${x.gaps === 1 ? "gap" : "gaps"}, last ${x.last}${x.wrong.length ? ` · wrote ${quote(x.wrong)}` : ""}`;

  return `${[
    `# ${s.course}`,
    "<!-- Generated by the tutoring skill. Don't edit: change the events and run `brief`. -->",
    `updated: ${s.updated} | status: ${s.status} | topic: ${s.topic}`,
    `next: ${s.next}${s.nextWhy?.why ? ` (${day(s.nextWhy.at)}: ${s.nextWhy.why})` : ""}`,
    `skills: ${count("weak")} weak, ${count("check")} to check, ${count("learning")} learning, ${count("solid")} solid`,
    ...(s.pending.length
      ? [
          `**${s.pending.length} mistakes have no cause yet, so what follows is incomplete: run \`pending ${s.course}\`**`,
        ]
      : []),
    "",
    "## Topics",
    "id | status | latest first try | weak skills",
    ...s.topics.map(
      (t) =>
        `${t.id} | ${t.status} | ${t.score ? `${t.score.score.join("/")} on ${day(t.score.at)}` : "-"} | ${t.weak}`,
    ),
    ...limited("Weak: teach or practise now", weak, 12, line, "None."),
    ...limited(
      "Rules",
      s.skills
        .filter(isRule)
        .sort(
          (a, b) =>
            ["weak", "check", "learning", "solid"].indexOf(a.state) -
              ["weak", "check", "learning", "solid"].indexOf(b.state) ||
            rank(a, b),
        ),
      12,
      (x) =>
        `- ${x.skill.slice(5)} · ${x.state} · ${x.gaps} ${x.gaps === 1 ? "gap" : "gaps"}, ${x.right} right, last ${x.last}${x.state === "weak" ? ` · wrote ${quote(x.wrong)}` : ""}`,
      "No evidence yet.",
    ),
    ...limited("Check: spelling or unclear cause", check, 8, line, "None."),
    ...(confused.size
      ? limited(
          "Mixed up",
          [...confused].sort((a, b) => b[1] - a[1]),
          8,
          ([k, n]) => `- ${k} (${n}×)`,
          "",
        )
      : []),
    ...limited(
      "Review: missed before, right since",
      review,
      12,
      (x) =>
        `- ${x.due} · ${x.skill} · right on ${x.days} ${x.days === 1 ? "day" : "days"} since, ${x.gaps} earlier`,
      "None.",
    ),
    ...limited(
      "Latest results",
      [...s.results].reverse(),
      6,
      (r) => `- ${day(r.at)} ${r.route} ${r.score.join("/")}`,
      "None.",
    ),
  ].join("\n")}\n`;
}

async function refresh(store, course) {
  const lang = course.split("/")[0];

  for (const c of store.tracked(lang))
    writeFileSync(
      join(store.dir, c, "STATE.md"),
      render(await summary(store, c), store.rules(lang)),
    );
  const rows = [];

  for (const c of store.tracked()) {
    const s = await summary(store, c);

    rows.push([c, s.status, s.topic, s.next, s.updated].join("\t"));
  }
  writeFileSync(
    join(store.dir, "INDEX.tsv"),
    `${["course\tstatus\ttopic\tnext\tupdated", ...rows].join("\n")}\n`,
  );
}

// ---------------------------------------------------------------------------
// Commands

const readInput = (path) =>
  readFileSync(!path || path === "-" ? 0 : path, "utf8");
const list = (text) =>
  text
    ? text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
const oneOf = (value, allowed, name) =>
  allowed.includes(value)
    ? value
    : fail(`${name} must be one of: ${allowed.join(", ")}`);

function courseOfAttempt(store, id) {
  const matches = store
    .tracked()
    .filter((c) =>
      store.events(c).some((e) => e.type === "attempt" && e.id === id),
    );

  return (
    matches[0] ??
    fail(
      `No attempt has the id ${id}. Get ids from: progress.mjs pending <course>`,
    )
  );
}

const commands = {
  async init(_, o) {
    const dir = resolve(o.dir ?? "progress");
    const config = join(dir, "config.json");

    mkdirSync(dir, { recursive: true });
    if (!existsSync(config)) {
      const guess = (path) =>
        existsSync(resolve(dir, path)) ? path : undefined;
      const paths = {
        courseData: o["course-data"]
          ? relative(dir, resolve(o["course-data"]))
          : guess("../src/data/course.ts"),
        content: o.content
          ? relative(dir, resolve(o.content))
          : guess("../content"),
      };

      writeFileSync(config, `${JSON.stringify(paths, null, 2)}\n`);
      console.log(`Created ${config}`, paths);
    }
    // Hand-written files from before this tool: keep a copy before they're regenerated
    for (const file of ["INDEX.tsv", ...oldFiles(dir)]) {
      const from = join(dir, file);
      const to = join(dir, "legacy", file);

      if (
        !existsSync(from) ||
        existsSync(to) ||
        /Generated by the (learning-progress|tutoring) skill/.test(
          readFileSync(from, "utf8"),
        )
      )
        continue;
      if (file === "INDEX.tsv" && new Store(dir).tracked().length) continue;
      mkdirSync(dirname(to), { recursive: true });
      // log.tsv is no longer used; the other two are regenerated in place
      if (file.endsWith("log.tsv")) renameSync(from, to);
      else copyFileSync(from, to);
      console.log(`Kept as legacy/${file}`);
    }
    for (const lang of list(o.lang)) {
      const file = join(dir, lang, "rules.tsv");
      const starter = join(dir, "../data/courses", lang, "rules.tsv");

      if (existsSync(file)) continue;
      mkdirSync(dirname(file), { recursive: true });
      if (existsSync(starter)) copyFileSync(starter, file);
      else writeFileSync(file, "id\tdescription\tpattern\n");
      console.log(
        `Created ${file}${existsSync(starter) ? "" : " (no starter list: add rules as you need them)"}`,
      );
    }
    console.log("Ready.");
  },

  async import([file], o, store) {
    const log = parseLog(readInput(file));
    const exercise = await resolveExercise(store, log, o.route);
    const content = store.content(exercise.route);
    const { added, warnings } = logEvents(
      log,
      exercise,
      content,
      store.events(exercise.course).filter((e) => e.route === exercise.route),
      o.history ? Number(o.history) : (log.history ?? 1),
    );

    store.append(exercise.course, added);
    await refresh(store, exercise.course);
    const n = (type) => added.filter((e) => e.type === type).length;

    console.log(
      added.length
        ? `${exercise.course}: added ${n("attempt")} attempts, ${n("round")} round results, ${n("activity")} other from ${exercise.route}`
        : `${exercise.course}: nothing new in this log (${exercise.route})`,
    );
    for (const r of added)
      if (r.type === "round")
        console.log(
          `  round ${r.round.split(".").at(-1)}: ${r.score.join("/")} right first try`,
        );
    for (const w of new Set(warnings)) console.log(`  note: ${w}`);
    if (!content)
      console.log(
        "  note: the exercise's content file is missing, so right answers weren't saved",
      );
    const open = pending(added);

    if (open.length) printPending(open, store.events(exercise.course));
  },

  async pending([course], _, store) {
    const open = pending(store.events(course));

    if (open.length) printPending(open, store.events(course));
    else console.log("Every mistake has a cause.");
  },

  async judge([ids], o, store) {
    oneOf(o.cause, CAUSES, "--cause");
    // A route stands for its mistakes and passes that have no cause yet
    const targets = list(ids).flatMap((id) => {
      if (!id.includes("/")) return id;
      const events = store.events(id.split("/").slice(0, 2).join("/"));
      const judged = judgements(events);

      return events
        .filter(
          (e) =>
            e.type === "attempt" &&
            e.route === id &&
            e.outcome !== "correct" &&
            !judged.has(e.id),
        )
        .map((e) => e.id);
    });

    if (!list(ids).length)
      fail("Usage: judge <id>[,<id>…]|<route> --cause <cause>");
    const found = targets.map((id) => [id, courseOfAttempt(store, id)]);
    const rules = list(o.rules);

    for (const [, course] of found)
      store.checkRules(course.split("/")[0], rules);
    for (const [attempt, course] of found)
      store.append(course, [
        {
          type: "judge",
          at: nowLocal(),
          attempt,
          cause: o.cause,
          by: o["by-learner"] ? "learner" : "agent",
          ...(rules.length && { rules }),
          ...(o["confused-with"] && { confusedWith: o["confused-with"] }),
          ...(o.note && { note: o.note }),
        },
      ]);
    for (const course of new Set(found.map((f) => f[1])))
      await refresh(store, course);
    console.log(`Judged ${found.length} as ${o.cause}`);
  },

  async tag([route, items, rules], _, store) {
    const course = route?.split("/").slice(0, 2).join("/");
    const names = list(rules);

    if (!names.length)
      fail('Usage: tag <route> <item>[,<item>…]|"*" <rule>[,<rule>…]');
    store.checkRules(course.split("/")[0], names);
    const content = store.content(route) ?? fail(`No content for ${route}`);
    const ids = content.items.map((i) => i.id);
    const wanted = items === "*" ? ["*"] : list(items);
    const unknown = wanted.filter((i) => i !== "*" && !ids.includes(i));

    if (unknown.length)
      fail(`Not in ${route}: ${unknown.join(", ")}. Items: ${ids.join(", ")}`);
    store.append(course, [
      { type: "tag", at: nowLocal(), route, items: wanted, rules: names },
    ]);
    await refresh(store, course);
    console.log(`Tagged ${wanted.join(", ")} with ${names.join(", ")}`);
  },

  async rule([lang, id, description, pattern = ""], _, store) {
    if (!/^[a-z0-9-]+$/.test(id ?? "") || !description)
      fail(
        'Usage: rule <lang> <id> "<what it covers>" ["<pattern>"] (the id in lowercase-with-dashes)',
      );
    if (pattern) rulePattern(pattern);
    if (store.rules(lang).has(id))
      fail(`${id} exists already: ${store.rules(lang).get(id).description}`);
    const file = join(store.dir, baseOf(lang), "rules.tsv");

    mkdirSync(dirname(file), { recursive: true });
    if (!existsSync(file)) writeFileSync(file, "id\tdescription\tpattern\n");
    appendFileSync(file, `${id}\t${oneLine(description)}\t${pattern}\n`);
    for (const c of store.tracked(lang)) await refresh(store, c);
    console.log(`Added rule ${id}`);
    if (!pattern)
      console.log(
        "It has no pattern, so only `tag` can show it was used correctly.",
      );
  },

  async add([course, file], _, store) {
    const input = JSON.parse(readInput(file));
    const seen = new Map();
    const events = (Array.isArray(input) ? input : [input]).map((x) => {
      oneOf(x.outcome, ["correct", "mistake", "pass"], "outcome");
      if (!x.expected && !x.skill)
        fail("Each answer needs `expected` or `skill`");
      const rules = x.rules ?? [];

      store.checkRules(course.split("/")[0], rules);
      const at = x.at ?? nowLocal();
      const route = x.route ?? `${course}/${x.topic ?? "conversation"}`;
      const item = x.item ?? oneLine(x.expected ?? x.skill);
      const base = hash(route, item, at, x.outcome, x.answer ?? "");
      const copy = (seen.get(base) ?? 0) + 1;

      seen.set(base, copy);

      return {
        type: "attempt",
        id: copy > 1 ? `${base}-${copy}` : base,
        at,
        route,
        item,
        skill: x.skill ?? skillOf(undefined, route, item, x.expected),
        outcome: x.outcome,
        ...(x.prompt && { prompt: x.prompt }),
        ...(x.expected && { expected: x.expected }),
        ...(x.answer !== undefined && { answer: x.answer }),
        ...(x.recognition && { recognition: true }),
        ...(rules.length && { rules }),
      };
    });
    const known = new Set(store.events(course).map((e) => e.id));
    const added = events.filter((e) => !known.has(e.id));

    store.append(course, added);
    await refresh(store, course);
    console.log(`${course}: added ${added.length} of ${events.length} answers`);
    const open = pending(added);

    if (open.length) printPending(open, store.events(course));
  },

  async claim([course, skill, state], o, store) {
    oneOf(state, CLAIMS, "The state");
    if (!/^(word|phrase|rule|item):./.test(skill))
      fail("The skill starts with word:, phrase:, rule: or item:");
    if (skill.startsWith("rule:"))
      store.checkRules(course.split("/")[0], [skill.slice(5)]);
    if (!o.why) fail("--why is required: say where this comes from");
    store.append(course, [
      { type: "claim", at: o.at ?? nowLocal(), skill, state, why: o.why },
    ]);
    await refresh(store, course);
    console.log(`Claimed ${skill} is ${state}`);
  },

  async decide([course], o, store) {
    if (!o.why) fail("--why is required: name the evidence");
    if (!o.next && !o.topic && !o["course-status"])
      fail(
        "Pass --next <route>, --topic <id> --status <status>, or --course-status",
      );
    if (o.verdict) oneOf(o.verdict, VERDICTS, "--verdict");
    if (o.topic) oneOf(o.status, TOPIC_STATUSES, "--status");
    if (o["course-status"])
      oneOf(
        o["course-status"],
        ["active", "paused", "done"],
        "--course-status",
      );
    if (o.next && o.next !== "-") {
      const all = await store.exercises();

      if (all.length && !all.some((e) => e.route === o.next))
        fail(
          `${o.next} isn't in the course data yet. Add the exercise first, then decide.`,
        );
      // Loaded only here: everything else works without the app's dependencies
      if (all.length) {
        const { setCurrent } = await import("./exercise.mjs");

        await setCurrent(o.next, resolve(store.dir, store.config.courseData));
      }
    }
    store.append(course, [
      {
        type: "decision",
        at: o.at ?? nowLocal(),
        ...(o.verdict && { verdict: o.verdict }),
        ...(o.next && { next: o.next }),
        ...(o.topic && { topic: o.topic, topicStatus: o.status }),
        ...(o["course-status"] && { courseStatus: o["course-status"] }),
        why: oneLine(o.why),
      },
    ]);
    await refresh(store, course);
    console.log("Saved the decision");
  },

  async brief([course], _, store) {
    if (!course) {
      for (const c of store.tracked()) await refresh(store, c);
      console.log(readFileSync(join(store.dir, "INDEX.tsv"), "utf8").trim());

      return;
    }
    if (!store.events(course).length)
      fail(`No evidence for ${course} yet. Import a log first.`);
    await refresh(store, course);
    console.log(
      readFileSync(join(store.dir, course, "STATE.md"), "utf8").trim(),
    );
  },

  async history([course, query], _, store) {
    if (!query) fail("Usage: history <course> <word, rule or part of a route>");
    const events = store.events(course);
    const judged = judgements(events);
    const q = query.toLowerCase();
    const rows = [];

    for (const e of new Map(
      events.filter((x) => x.type === "attempt").map((x) => [x.id, x]),
    ).values()) {
      const j = judged.get(e.id);

      if (
        [e.skill, e.route, ...(j?.rules ?? []).map((r) => `rule:${r}`)].some(
          (t) => t.toLowerCase().includes(q),
        )
      )
        rows.push([
          e.at,
          `${e.outcome} · ${e.skill} · ${written(e) ?? "-"} · ${e.outcome === "correct" ? "" : `${j?.cause ?? "no cause"}${j?.note ? ` (${j.note})` : ""} · `}${e.id}${submission(e)}`,
        ]);
    }
    for (const r of currentRounds(events))
      for (const x of r.right)
        if (x.skill.toLowerCase().includes(q))
          rows.push([r.at, `right · ${x.skill} · ${r.route}`]);
    for (const d of events)
      if (d.type === "decision" && JSON.stringify(d).toLowerCase().includes(q))
        rows.push([
          d.at,
          `decision · ${d.next ?? d.topic ?? d.courseStatus} · ${d.why}`,
        ]);
    console.log(
      rows
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map((r) => r.join("  "))
        .join("\n") || "Nothing found.",
    );
  },

  async legacy([course], _, store) {
    const file = ["legacy", ""]
      .map((d) => join(store.dir, d, course, "log.tsv"))
      .find(existsSync);

    if (!file) fail(`No old log.tsv for ${course}`);
    const known = new Set(store.events(course).map((e) => e.id));
    const seen = new Map();
    const added = [];
    const rounds = new Set(
      store
        .events(course)
        .flatMap((e) =>
          e.type === "round" || e.type === "activity"
            ? [`${e.route} ${day(e.at)}`]
            : [],
        ),
    );

    for (const line of readFileSync(file, "utf8")
      .split("\n")
      .slice(1)
      .filter(Boolean)) {
      const [at, route, first, , , verdict, note] = line.split("\t");
      const copy = (seen.get(line) ?? 0) + 1;

      seen.set(line, copy);
      const id = hash("legacy", line, copy);
      const m = first.match(/^(\d+)\/(\d+)$/);

      if (!known.has(id) && !rounds.has(`${route} ${at}`))
        added.push({
          type: "result",
          id,
          at,
          route,
          ...(m && { score: [Number(m[1]), Number(m[2])] }),
          verdict,
          note,
        });
    }
    store.append(course, added);
    await refresh(store, course);
    console.log(`${course}: added ${added.length} old results (scores only)`);
  },

  async check(_, __, store) {
    const problems = [];

    for (const course of store.tracked()) {
      const events = store.events(course);
      const ids = new Set();
      const attempts = new Set(
        events.filter((e) => e.type === "attempt").map((e) => e.id),
      );
      const rules = store.rules(course.split("/")[0]);

      events.forEach((e, i) => {
        const where = `${course}/events.jsonl:${i + 1}`;

        if (
          ![
            "attempt",
            "round",
            "activity",
            "judge",
            "tag",
            "claim",
            "decision",
            "result",
          ].includes(e.type)
        )
          problems.push(`${where} unknown type ${e.type}`);
        if (e.id && ids.has(e.id))
          problems.push(`${where} duplicate id ${e.id}`);
        ids.add(e.id);
        if (e.type === "judge" && !attempts.has(e.attempt))
          problems.push(`${where} judges an unknown attempt`);
        if (e.type === "judge" && !CAUSES.includes(e.cause))
          problems.push(`${where} unknown cause ${e.cause}`);
        for (const r of e.rules ?? [])
          if (!rules.has(r)) problems.push(`${where} unknown rule ${r}`);
      });
      const state = join(store.dir, course, "STATE.md");
      const fresh = render(await summary(store, course), rules);

      if (!existsSync(state) || readFileSync(state, "utf8") !== fresh)
        problems.push(
          `${course}/STATE.md is out of date or was edited: run brief ${course}`,
        );
    }
    if (problems.length) fail(problems.join("\n"));
    console.log(`OK: ${store.tracked().join(", ") || "no courses yet"}`);
  },
};

function oldFiles(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((l) => l.isDirectory() && l.name !== "legacy")
    .flatMap((l) =>
      readdirSync(join(dir, l.name), { withFileTypes: true })
        .filter((c) => c.isDirectory())
        .flatMap((c) =>
          ["STATE.md", "log.tsv"].map((f) => join(l.name, c.name, f)),
        ),
    );
}

function printPending(attempts, events) {
  const answers = new Set(
    events
      .flatMap((e) =>
        e.type === "attempt"
          ? [e.skill]
          : e.type === "round"
            ? e.right.map((x) => x.skill)
            : [],
      )
      .filter((skill) => skill.startsWith("word:"))
      .map((skill) => skill.slice(5).toLowerCase()),
  );
  const other = (a) =>
    a.answer &&
    a.answer !== a.expected &&
    a.answer.toLowerCase() !== a.expected?.toLowerCase() &&
    answers.has(oneLine(a.answer).toLowerCase());

  console.log(
    "Mistakes without a cause (id · expected · written · what differs):",
  );
  for (const a of attempts)
    console.log(
      a.tests
        ? `  ${a.id} · ${a.route} · ${written(a)}${submission(a)}`
        : `  ${a.id} · ${oneLine(a.expected ?? a.prompt ?? "")} · ${oneLine(a.answer ?? "-")} · ${other(a) ? "another answer from this course" : difference(a.answer, a.expected)}`,
    );
}

const usage = `progress.mjs <command> [--dir progress]

  init [--lang de,da] [--course-data f] [--content dir]   set up a store (safe to repeat)
  brief [course]                                          overview, or one course's state
  import [file] [--route r] [--history n]                 save a pasted "Copy log" (stdin by default)
  pending <course>                                        mistakes without a cause
  judge <id,…|route> --cause ${CAUSES.join("|")}
        [--rules a,b] [--confused-with x] [--note t] [--by-learner]
  decide <course> [--next route|-] [--verdict v] [--topic id --status s] [--course-status s] --why t
  history <course> <text>                                 everything about a word, rule or exercise
  tag <route> <items|"*"> <rules>                         which rules an exercise's items practise
  rule <lang> <id> "<description>" ["<pattern>"]          add a rule to the fixed list
  add <course> [file]                                     answers from outside the app, as JSON
  claim <course> <skill> weak|check|solid --why t         knowledge without item evidence
  legacy <course>                                         scores from an old log.tsv
  check                                                   validate everything`;

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: Object.fromEntries(
      [
        "dir",
        "lang",
        "course-data",
        "content",
        "route",
        "history",
        "cause",
        "rules",
        "confused-with",
        "note",
        "next",
        "verdict",
        "topic",
        "status",
        "course-status",
        "why",
        "at",
      ]
        .map((name) => [name, { type: "string" }])
        .concat([["by-learner", { type: "boolean" }]]),
    ),
  });
  const [name, ...rest] = positionals;

  if (!Object.hasOwn(commands, name ?? "")) {
    console.log(usage);
    process.exitCode = name ? 1 : 0;

    return;
  }
  // By default the store of the repository this skill is part of
  values.dir ??=
    process.env.PROGRESS_DIR ?? join(here, "..", "..", "..", "..", "progress");
  await commands[name](
    rest,
    values,
    name === "init" ? undefined : new Store(values.dir),
  );
}

// The real path: agents may run this through a linked skill folder
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
)
  main().catch((error) => {
    console.error(
      error instanceof UserError || error.code?.startsWith("ERR_PARSE_ARGS")
        ? error.message
        : error,
    );
    process.exitCode = 1;
  });
