#!/usr/bin/env node
// Adds questions with one correct option each, as JSON from stdin. Usage: --help
import { addExercise, check, unique, withIds } from "./exercise.mjs";

await addExercise("multipleChoice", {
  build: (data) => {
    const items = withIds(data.items, (item) => item.context ?? item.prompt);

    for (const { id, prompt, options = [] } of items) {
      check(prompt, `${id} has no prompt.`);
      check(
        options.length > 1 && unique(options.map((option) => option.text)),
        `${id} needs two or more different options.`,
      );
      check(
        options.filter((option) => option.correct).length === 1,
        `${id} needs exactly one option with "correct": true.`,
      );
    }

    return { ...data, items };
  },
});
