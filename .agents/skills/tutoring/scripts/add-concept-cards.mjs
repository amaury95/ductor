#!/usr/bin/env node
// Adds cards to recall and grade yourself, as JSON from stdin. Usage: --help
import { addExercise, check, withIds } from "./exercise.mjs";

await addExercise("conceptCards", {
  build: (data) => {
    const cards = withIds(data.cards, (card) => card.prompt);

    for (const { id, prompt, answer } of cards)
      check(prompt && answer, `${id} needs a prompt and an answer.`);

    return { ...data, cards };
  },
});
