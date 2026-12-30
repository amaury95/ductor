#!/usr/bin/env node
// Adds a book to read, from an EPUB file. Usage: --help
import { readFileSync } from "node:fs";

import { addExercise, check } from "./exercise.mjs";

await addExercise("book", {
  input: "none",
  build: (_, { media, options }) => {
    const book = media("epub");

    check(
      readFileSync(options.file).subarray(0, 2).toString() === "PK",
      `${options.file} isn't a real EPUB (a zip file).`,
    );

    return { book, ...(options.intro && { intro: options.intro }) };
  },
});
