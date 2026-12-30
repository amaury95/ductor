#!/usr/bin/env node
// Adds an alphabet, as JSON from stdin. Usage: --help
import { addExercise, check, unique } from "./exercise.mjs";

await addExercise("letters", {
  build: (data) => {
    check(data.letters?.length > 0, "The exercise has no letters.");
    check(
      unique(data.letters.map((letter) => letter.upper)),
      'Every letter needs its own "upper": progress is saved under it.',
    );
    for (const { upper, lower, name, sound, example } of data.letters)
      check(
        lower && name && sound && example?.word && example.translation,
        `${upper} needs lower, name, sound, example.word and example.translation.`,
      );

    return data;
  },
});
