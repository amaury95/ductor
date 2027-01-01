---
name: course-design
description: Plan a new Ductor course or level, or reorganise one, and write its COURSE.md and CONTENT.md. Only when the owner asks for it. For exercises, logs and progress, use the tutoring skill.
---

# Course design

Plan a course with the owner once. The [tutoring skill](../tutoring/SKILL.md) then teaches it.

## Rules

1. **The owner decides.** Create or reorganise nothing before they approve the outline.
2. **Start from the goal:** what the learner can do at the end. Every level and topic must lead there.
3. **Look before you write.** Check the existing courses, recognised frameworks and the [source books](../tutoring/references/books.md). Never copy a syllabus or publish source material.
4. **The course says how it's taught.** The skills hold only ground rules, so every teaching choice goes in `COURSE.md`: the steps of a topic, when to move on, what to review, and how to write. Don't repeat the skills there.
5. **Keep `COURSE.md` short.** One table says what comes next and one rule says when a topic is mastered. Leave out what the exercise guides already say, and what no longer applies. The last section, "The tutor's own rules", starts empty and belongs to the tutor.
6. **Plan the next level in detail, and the later ones only as goals.** Don't write exercises in advance: they come from the learner's progress.
7. **What's published stays.** Never rename, reorder or delete a level or topic. When a rule changes, say from when it applies and what happens to topics already started.

## A new course or level

1. **Ask only what you can't find out:** who it's for, where they start, their goal, the language of the explanations, and any sources.
2. **Propose the outline:** the levels with their goals, the first level's topics in order, the exercises of a topic, and when to move on. Wait for approval.
3. **Create it** from the root of this repository:

   ```bash
   node .agents/skills/course-design/scripts/add-course.mjs <course>/<level> --name "Course name" --title "Level title"
   ```

   It adds them to the app, and creates `COURSE.md` and `CONTENT.md` in `content/` without overwriting anything. Leave out `--name` if the course exists. `--code` sets a short label for a level with a long id.
4. **Replace every `…`** in the two files.
5. **Hand over to tutoring:** run `node .agents/skills/tutoring/scripts/progress.mjs init --lang <course>`, then create the first exercise.

## The files

A course has levels, a level has topics, and a topic has exercises. The plan is in `content/` and is never published:

- **`<course>/COURSE.md`:** how the course is taught, and its levels
- **`<course>/<level>/CONTENT.md`:** the level's goal, and its topics in order

**Ids are permanent,** because they're in every route. For a language, use its code, with a suffix for a second course (`es`, `es-travel`): both share the learner's words and rules. For another subject, use one short word, and say in `COURSE.md` which `--language` the scripts need.
