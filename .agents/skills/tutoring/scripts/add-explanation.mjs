#!/usr/bin/env node
// Adds a lesson to read. Its Markdown comes from stdin. Usage: --help
import { addExercise } from "./exercise.mjs";

await addExercise("explanation", {
  input: "text",
  build: (markdown) => ({ markdown }),
});
