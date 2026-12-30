#!/usr/bin/env node
// Adds an exercise of typed answers, as JSON from stdin. Usage: --help
import { addExercise, check, unique, withIds } from "./exercise.mjs";

/** A negative number is right with either minus sign. */
const bothMinusSigns = (answers) => [
  ...new Set(
    answers.flatMap((answer) =>
      /^[-−]\d/.test(answer)
        ? [answer, `-${answer.slice(1)}`, `−${answer.slice(1)}`]
        : [answer],
    ),
  ),
];

await addExercise("typing", {
  build: (data) => {
    const items = withIds(data.items, (item) => item.answers?.[0]);

    for (const { id, prompt, answers, hint } of items) {
      check(prompt, `${id} has no prompt.`);
      check(
        answers?.length > 0 && unique(answers),
        `${id} needs one or more different answers.`,
      );
      check(
        answers.every((answer) => answer === answer.trim()),
        `${id}: an answer starts or ends with a space.`,
      );
      check(
        !answers.some((answer) => hint?.includes(answer)),
        `${id}: the hint gives the answer away.`,
      );
    }

    return {
      ...data,
      items: items.map((item) => ({
        ...item,
        answers: bothMinusSigns(item.answers),
      })),
    };
  },
});
