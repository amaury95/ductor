import type { Exercise, Level } from "../data/course.ts";

// Relative with its extension, so the tests can run this file directly in Node
import { courses } from "../data/course.ts";

/** Finds an exercise and where it sits in its course. */
export function findExercise(route: string) {
  for (const [language, levels] of Object.entries(courses))
    for (const level of levels)
      for (const topic of level.topics)
        for (const exercise of topic.exercises)
          if (exercise.route === route)
            return { language, level, topic, exercise };

  return undefined;
}

/** Every exercise of a course, in order. */
const exercisesOf = (levels: Level[]) =>
  levels.flatMap((level) => level.topics).flatMap((topic) => topic.exercises);

/** The link to the exercise after this one in its course, or null after the last. */
export function nextLink(route: string) {
  const found = findExercise(route);

  if (!found) return null;
  const exercises = exercisesOf(courses[found.language]);
  const next = exercises[exercises.indexOf(found.exercise) + 1];

  return next ? `/task/${next.route}` : null;
}

const isoDateTime =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/** Milliseconds since the epoch for a valid ISO date-time with a time zone, else undefined. */
export function parseExerciseDate(date: string) {
  if (!isoDateTime.test(date)) return undefined;
  const time = Date.parse(date);

  return Number.isFinite(time) ? time : undefined;
}

/** The exercises of the course with the latest date, in order. */
export function latestCourse(data: Record<string, Level[]> = courses) {
  let latest = -Infinity;
  let found: Exercise[] = [];

  for (const levels of Object.values(data)) {
    const exercises = exercisesOf(levels);
    const time = Math.max(
      ...exercises.map(({ date }) => parseExerciseDate(date) ?? -Infinity),
    );

    if (time > latest) [latest, found] = [time, exercises];
  }

  return found;
}

/** How many exercises a course has, as text. */
export function exerciseCount(course: string) {
  const count = exercisesOf(courses[course] ?? []).length;

  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}
