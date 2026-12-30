#!/usr/bin/env node
// Adds a text whose gaps share one bank of options, as JSON from stdin. Usage: --help
import { addExercise, check, checkGaps, unique } from "./exercise.mjs";

await addExercise("gapBank", {
  build: (data) => {
    checkGaps(data.text, data.gaps, () => data.options);
    check(
      unique(data.gaps.map((gap) => gap.answer)),
      "Two gaps have the same answer, but each option can be used only once.",
    );

    return data;
  },
});
