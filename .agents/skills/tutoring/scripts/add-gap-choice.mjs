#!/usr/bin/env node
// Adds a text in which every gap has its own options, as JSON from stdin. Usage: --help
import { addExercise, checkGaps } from "./exercise.mjs";

await addExercise("gapChoice", {
  build: (data) => {
    checkGaps(data.text, data.gaps, (gap) => gap.options);

    return data;
  },
});
