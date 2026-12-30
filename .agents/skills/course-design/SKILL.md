---
name: course-design
description: Plan and add a Ductor course or level, and define the structure all courses share. Covers agreeing on the goal, proposing the outline, creating the course with a script, and writing its COURSE.md and CONTENT.md. Use when the owner wants a new course or level, or wants to reorganise one. For exercises, logs and progress, use the tutoring skill.
---

# Course design

A course is planned here once, then taught with the [tutoring skill](../tutoring/SKILL.md). [structure.md](references/structure.md) defines what every course has in common: read it first. Run commands from the root of this repository.

1. **Agree on the goal.** Ask only what you can't find out: who it's for, where they start, what they want to be able to do, the language of the explanations, and any sources.
2. **Look before you write.** Check the existing courses, recognised frameworks for the subject, and the sources (see [books.md](../tutoring/references/books.md)). Never copy a syllabus.
3. **Propose the outline:** the levels with their goals, the first level's topics in order, and anything that differs from the shared structure. **Wait for the owner's approval.**
4. **Create the course,** or add a level to one:

   ```bash
   node .agents/skills/course-design/scripts/add-course.mjs <course>/<level> --name "Course name" --title "Level title"
   ```

   It adds them to the app and creates `content/<course>/COURSE.md` and `content/<course>/<level>/CONTENT.md` from the [templates](assets/). It never overwrites a file. `--name` is only needed for a new course. `--code` sets a short label for the level, if its id is long.
5. **Fill in both files,** replacing every `…`. Detail the first level fully. Later levels can wait until the learner gets close: until then, `COURSE.md` lists only their goals.
6. **Hand over to tutoring.** Run `node .agents/skills/tutoring/scripts/progress.mjs init --lang <course>`, then create only the first topic's starting exercises.

## Names

- **A course's id is permanent:** it's in every route. Use the language code for a language, with a suffix for a second course in it (`es`, `es-travel`): such courses share the learner's words and rules. Use one short word for any other subject.
- **If the id isn't a language code,** `COURSE.md` must say which `--language` the scripts need.
- **Level and topic ids** are short and lower case, with `-` or `_` between words.

## Reorganise a course

- **Add to `COURSE.md` and `CONTENT.md`;** leave published exercises, routes and keys as they are.
- **Say from when a new rule applies,** and what happens to topics already started.
- **Keep only what's specific.** If a rule suits every course, propose it to the owner for [structure.md](references/structure.md) and remove it from the course.

## Never

- Rename, reorder or delete a published topic.
- Publish source material.
- Write all of a course's exercises in advance: they're written from the learner's progress.
