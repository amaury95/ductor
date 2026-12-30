// What the add-*.mjs scripts share: they check an exercise, write its file under content/ and add it
// to src/data/course.ts. Usage of each: node .agents/skills/tutoring/scripts/add-<type>.mjs --help
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { text as readAll } from "node:stream/consumers";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { fromJson, toJson } from "@bufbuild/protobuf";
import prettier from "prettier";
import ts from "typescript";

import { AssignmentSchema } from "../../../../src/gen/assignment/v1/assignment_pb.ts";

const here = dirname(fileURLToPath(import.meta.url));

/** The repository. The tests use a folder of their own. */
export const root = process.env.DUCTOR_ROOT ?? resolve(here, "../../../..");
const coursePath = join(root, "src/data/course.ts");
const site = "https://buildlanguage.github.io/#/task/";

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

/** Runs a script's main function; a failed check prints its message only. */
export async function main(run) {
  try {
    await run();
  } catch (error) {
    console.error(`${error.message}`);
    process.exitCode = 1;
  }
}

export const unique = (list) => new Set(list).size === list.length;

/** Gives items without an ID one made from their text, which stays the same from then on. */
export function withIds(items, textOf) {
  check(Array.isArray(items) && items.length > 0, "The exercise has no items.");
  const result = items.map((item) => ({
    ...item,
    id:
      item.id ??
      String(textOf(item) ?? "")
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .slice(0, 40)
        .replace(/^-|-$/g, ""),
  }));
  const ids = result.map((item) => item.id);

  check(
    ids.every(Boolean) && unique(ids),
    `Every item needs an "id" of its own. Got: ${ids.join(", ")}`,
  );

  return result;
}

/** Every gap is in the text once, in order, and its answer is one of its options. */
export function checkGaps(text, gaps, optionsOf) {
  check(gaps?.length > 0, "The exercise has no gaps.");
  const markers = [...(text ?? "").matchAll(/\{\{(.*?)\}\}/g)].map((m) => m[1]);
  const ids = gaps.map((gap) => gap.id);

  check(
    markers.join() === ids.join() && unique(ids),
    `The text's {{markers}} and the gaps must be the same, in the same order.\n  text: ${markers.join(", ")}\n  gaps: ${ids.join(", ")}`,
  );
  for (const gap of gaps) {
    const options = optionsOf(gap) ?? [];

    check(
      /^[a-z0-9-]+$/.test(gap.id),
      `Gap ID "${gap.id}": use a-z, 0-9 and - only.`,
    );
    check(
      options.length > 1 && unique(options),
      `Gap ${gap.id} needs two or more different options.`,
    );
    check(
      options.includes(gap.answer),
      `Gap ${gap.id}: the answer "${gap.answer}" isn't one of its options.`,
    );
  }
}

// ---------------------------------------------------------------------------
// The course tree in src/data/course.ts

export const property = (object, name) =>
  object?.properties.find((p) => p.name?.text === name)?.initializer;
export const withText = (list, name, value) =>
  list?.elements.find((e) => property(e, name)?.text === value);

/** The course data as a syntax tree, so an edit touches only its own lines. */
export function courseTree() {
  const source = readFileSync(coursePath, "utf8");
  const file = ts.createSourceFile(coursePath, source, ts.ScriptTarget.Latest);
  let courses, languages;

  ts.forEachChild(file, (node) => {
    if (ts.isVariableStatement(node))
      for (const { name, initializer } of node.declarationList.declarations)
        if (name.text === "courses") courses = initializer;
        else if (name.text === "languages") languages = initializer;
  });
  check(courses, `No \`courses\` in ${coursePath}`);

  return { source, courses, languages };
}

const insert = (source, at, text) =>
  source.slice(0, at) + text + source.slice(at);
export const append = (source, list, text) =>
  insert(
    source,
    list.end - 1,
    `${list.elements.length && !list.elements.hasTrailingComma ? "," : ""}${text},`,
  );

export async function saveCourse(source) {
  const options = await prettier.resolveConfig(coursePath);

  writeFileSync(
    coursePath,
    await prettier.format(source, { ...options, filepath: coursePath }),
  );
}

const now = () => new Date().toISOString().replace(/\.\d+/, "");

const findRoute = (courses, route) =>
  courses.properties
    .flatMap((language) => [...language.initializer.elements])
    .flatMap((level) => [...property(level, "topics").elements])
    .flatMap((topic) => [...property(topic, "exercises").elements])
    .find((e) => property(e, "route")?.text === route);

/** course.ts with the exercise at the end of its topic, which is created if it has a title. */
function withExercise({ route, title, topic, topicTitle, current, next }) {
  const { source, courses } = courseTree();
  const [language, level] = route.split("/");
  const levels = property(courses, language);

  check(
    levels,
    `There is no course "${language}". A new one needs the owner and the course-design skill.`,
  );
  const topics = property(withText(levels, "id", level), "topics");

  check(
    topics,
    `"${language}" has no level "${level}". A new one needs the owner and the course-design skill.`,
  );
  check(
    !next || findRoute(courses, next),
    `--next: no exercise in course.ts has the route "${next}".`,
  );
  const entry = JSON.stringify({
    title,
    route,
    ...(current && { date: now() }),
    next,
  });
  const found = withText(topics, "id", topic);

  if (found) return append(source, property(found, "exercises"), entry);
  check(
    topicTitle,
    `${language}/${level} has no topic "${topic}". Add --topic-title "…" to create it, or --topic <id> to use one of:\n  ${topics.elements.map((t) => property(t, "id").text).join("\n  ")}`,
  );

  return append(
    source,
    topics,
    `{ id: ${JSON.stringify(topic)}, title: ${JSON.stringify(topicTitle)}, exercises: [${entry}] }`,
  );
}

/** Makes an exercise the one the home page shows: the one with the latest date. */
export async function setCurrent(route) {
  const { source, courses } = courseTree();
  const exercise = findRoute(courses, route);

  check(exercise, `No exercise in course.ts has the route "${route}".`);
  const date = property(exercise, "date");

  await saveCourse(
    date
      ? source.slice(0, date.pos) + ` "${now()}"` + source.slice(date.end)
      : append(
          source,
          { end: exercise.end, elements: exercise.properties },
          ` date: "${now()}"`,
        ),
  );
}

// ---------------------------------------------------------------------------
// Adding an exercise

const git = (...args) => {
  try {
    return execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
};

/** Copies a media file next to the exercise, and gives its path under content/. */
export function mediaPath(route, file, extension) {
  check(file, `Which file? Add --file <path>.${extension}`);
  check(
    file.endsWith(`.${extension}`) && existsSync(file),
    `Not an existing .${extension} file: ${file}`,
  );
  const content = join(root, "content");
  const inside = relative(content, resolve(file));

  if (!inside.startsWith("..")) return { path: inside };
  const path = join(dirname(route), basename(file));

  check(!existsSync(join(content, path)), `content/${path} already exists.`);

  return { path, copy: () => copyFileSync(file, join(content, path)) };
}

/**
 * Runs one add-<type>.mjs script. `build` turns the input (JSON from stdin, or its text with
 * `input: "text"`, or nothing with `input: "none"`) into the type's message, and checks its rules.
 */
export const addExercise = (type, { input = "json", build }) =>
  main(async () => {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        title: { type: "string" },
        topic: { type: "string" },
        "topic-title": { type: "string" },
        next: { type: "string" },
        key: { type: "string" },
        language: { type: "string" },
        file: { type: "string" },
        intro: { type: "string" },
        current: { type: "boolean" },
        replace: { type: "boolean" },
        "dry-run": { type: "boolean" },
        help: { type: "boolean" },
      },
    });
    const name = type.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

    if (values.help) {
      console.log(
        readFileSync(join(here, `../references/exercises/${name}.md`), "utf8"),
      );

      return;
    }
    const [route] = positionals;

    check(
      positionals.length === 1 && /^[a-z-]+(\/[a-z0-9_-]+){3,}$/.test(route),
      "Give one route, <language>/<level>/<topic>/<exercise>, in lower case. See --help.",
    );
    const path = join(root, "content", `${route}.json`);
    const old = existsSync(path) && JSON.parse(readFileSync(path, "utf8"));

    if (values.replace) {
      check(!values.next, "--next is for new exercises only.");
      check(
        old,
        `content/${route}.json doesn't exist, so there is nothing to replace.`,
      );
      check(
        !git("ls-files", `public/content/${route}.json`),
        `${route} is already published, and learners never receive changes to a published route. Add it under a new route, with --key ${old.key} if their progress should carry over.`,
      );
    } else {
      check(
        !old,
        `content/${route}.json already exists. Use another route, or --replace if it was never published.`,
      );
      check(values.title, 'Give the title shown in the sidebar: --title "…"');
    }
    const key = values.key ?? (old ? old.key : route.replaceAll("/", "."));

    if (!values.key)
      for (const file of globSync("content/**/*.json", { cwd: root }))
        check(
          join(root, file) === path ||
            JSON.parse(readFileSync(join(root, file), "utf8")).key !== key,
          `The key ${key} is already used by ${file}.`,
        );

    const raw = input === "none" ? "" : (await readAll(process.stdin)).trim();

    check(input === "none" || raw, "Nothing arrived on stdin. See --help.");
    let data = raw;

    if (input === "json")
      try {
        data = JSON.parse(raw);
      } catch (error) {
        throw new Error(`The input isn't valid JSON: ${error.message}`);
      }
    const media = {};
    const message = build(data, {
      route,
      options: values,
      media: (extension) =>
        Object.assign(media, mediaPath(route, values.file, extension)).path,
    });
    const field = AssignmentSchema.oneofs[0].fields.find(
      (f) => f.localName === type,
    );

    if (field.message.fields.some((f) => f.localName === "language")) {
      message.language ??= values.language ?? key.split(/[.-]/)[0];
      check(
        /^[a-z]{2,3}(-|$)/.test(message.language),
        `"${message.language}" isn't a language code. Add --language <code>, or the --key the course file asks for.`,
      );
    }
    const blank = JSON.stringify(message).match(/"([^"]+)":"\s*"/);

    check(
      !blank,
      `"${blank?.[1]}" is empty. Leave optional fields out instead.`,
    );
    for (const [, image] of JSON.stringify(message).matchAll(
      /"image":"(.*?)"/g,
    ))
      check(
        /^https:\/\/\w+\.wikimedia\.org\/wikipedia\/commons\/[^?"\s]+\.(jpe?g|png|webp|gif|svg)$/i.test(
          image,
        ),
        `"${image}" isn't the address of a picture on Wikimedia Commons, without "?…". See Pictures in exercises.md.`,
      );
    // Unknown fields and wrong types fail here
    const json = toJson(
      AssignmentSchema,
      fromJson(AssignmentSchema, { key, [type]: message }),
    );
    const course =
      !values.replace &&
      withExercise({
        route,
        title: values.title,
        topic: values.topic ?? route.split("/")[2],
        topicTitle: values["topic-title"],
        current: values.current,
        next: values.next,
      });

    if (values["dry-run"]) {
      console.log(JSON.stringify(json, null, 2));
      console.log("Everything is fine. Nothing was written.");

      return;
    }
    mkdirSync(dirname(path), { recursive: true });
    media.copy?.();
    writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
    if (course) await saveCourse(course);
    else if (values.current) await setCurrent(route);
    console.log(
      `${old ? "Replaced" : "Added"} content/${route}.json (key ${key})`,
    );
    console.log(`Link once published: ${site}${route}`);
  });
