# Audio

A recording to download and listen to. It continues where the learner stopped, and saves when they reach the end. There is no input: give the MP3 file.

```bash
node .agents/skills/tutoring/scripts/add-audio.mjs es/beginner/food/listening-1 --title "Listening" --file ./recording.mp3 --intro "Listen twice, then answer aloud."
```

- `--file` is copied next to the exercise under `content/`. A file that's already under `content/` stays where it is.
- `--intro` is optional text above the player.
- **Publish only recordings we have the rights to.** Never textbook or exam recordings.
