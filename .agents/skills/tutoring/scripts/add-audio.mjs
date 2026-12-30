#!/usr/bin/env node
// Adds a recording to listen to, from an MP3 file. Usage: --help
import { addExercise } from "./exercise.mjs";

await addExercise("audio", {
  input: "none",
  build: (_, { media, options }) => ({
    audio: media("mp3"),
    ...(options.intro && { intro: options.intro }),
  }),
});
