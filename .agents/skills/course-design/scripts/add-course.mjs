#!/usr/bin/env node
// Adds a course, or a level to one, to src/data/ and creates its COURSE.md and CONTENT.md.
// Usage: node add-course.mjs <course>/<level> --name "Course name" --title "Level title" [--code AB]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";

import {
  append,
  check,
  courseFile,
  coursePath,
  main,
  readData,
  root,
  saveData,
  withText,
} from "../../tutoring/scripts/exercise.mjs";

await main(async () => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      name: { type: "string" },
      title: { type: "string" },
      code: { type: "string" },
    },
  });
  const [, course, level] =
    positionals[0]?.match(/^([a-z]+(?:-[a-z]+)*)\/([a-z0-9_-]+)$/) ?? [];

  check(level, "Give one <course>/<level>, in lower case.");
  check(values.title, 'Give the level\'s title: --title "…"');
  const path = courseFile(course);
  const { source, levels } = existsSync(path) ? readData(path) : {};

  check(
    !withText(levels, "id", level),
    `${course}/${level} is already in the app.`,
  );
  check(
    levels ? !values.name : values.name,
    levels
      ? `The course "${course}" exists already, so leave --name out.`
      : `"${course}" is a new course. Give its name in the app: --name "…"`,
  );
  const entry = JSON.stringify({
    id: level,
    ...(values.code && { code: values.code }),
    title: values.title,
    topics: [],
  });

  if (levels) await saveData(append(source, levels, entry), path);
  else {
    const { source, courses, languages } = readData(coursePath);
    const name = course.replace(/-./g, (part) => part[1].toUpperCase());

    mkdirSync(dirname(path), { recursive: true });
    await saveData(
      `import type { Level } from "../course.ts";\n\nconst levels: Level[] = [${entry}];\n\nexport default levels;\n`,
      path,
    );
    // `courses` comes after `languages` in the file, so it's edited first
    await saveData(
      append(
        append(
          source,
          { end: courses.end, elements: courses.properties },
          name === course ? name : `${JSON.stringify(course)}: ${name}`,
        ),
        languages,
        JSON.stringify({ id: course, name: values.name }),
      ).replace(
        /^(?!import |\/\/)/m,
        `import ${name} from "./courses/${course}.ts";\n`,
      ),
      coursePath,
    );
  }
  console.log(`Added ${course}/${level} to src/data/courses/${course}.ts`);
  const texts = { ...values, course, level };

  for (const file of [`${course}/COURSE.md`, `${course}/${level}/CONTENT.md`]) {
    const path = join(root, "content", file);

    if (existsSync(path)) {
      console.log(`Kept content/${file}`);
      continue;
    }
    const template = join(
      import.meta.dirname,
      "../assets",
      file.split("/").at(-1),
    );

    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(
      path,
      readFileSync(template, "utf8").replace(
        /\{\{(\w+)\}\}/g,
        (_, key) => texts[key],
      ),
    );
    console.log(`Created content/${file}: replace every "…"`);
  }
  if (levels) console.log(`Add the level to content/${course}/COURSE.md too.`);
});
