# Saved progress

Progress lives only in the browser (IndexedDB) of the device it was made on, as the JSON of a message, under the exercise's `key`. Nothing merges it between devices. The learner gives a tutor their results by copying the log.

## Save something

Each type's progress has its own message, in `<type>_progress.proto` beside its content. [progress.proto](../../../../proto/exercises/progress/v1/progress.proto) has the parts they share: the log, the counts and the practice round.

```proto
// What is saved about a learner's work on `Words`.
message WordsProgress {
  // Words the learner marked as known.
  repeated string known = 1;
  repeated exercises.progress.v1.LogEntry log = 2;
}
```

```tsx
const progress = useProgress(WordsProgressSchema);

if (progress.status === "loading") return <LoadingBody />;

const markKnown = (word: string) =>
  progress.update((current) => {
    current.known.push(word);
  });
```

`useProgress(schema)` returns:

- `status`: `"loading"` during the first read, then `"ready"`, or `"error"` if reading failed
- `value`: the saved message, empty if nothing is saved yet. Don't change it directly
- `update(change)`: gives `change` a fresh copy to edit, shows the result at once and saves in the background
- `storeKey`: the exercise's `key`

Views that practise items in rounds use `usePracticeProgress(schema, ids, rules)` instead. Its message has `items`, `round` and `log`.

[savedProgress.ts](../../../../src/exercises/savedProgress.ts) also reads progress saved before the schema existed, and leaves out damaged parts instead of losing everything.

## The activity log

[log.ts](../../../../src/exercises/log.ts) keeps the newest 500 entries of each exercise and turns them into text. Entries hold item IDs, not prompts: a view passes a `describe` function that looks up the text. `usePracticeProgress` logs attempts by itself. Any other view adds entries with `logEntry` and `appendLog`, and shows [CopyLog](../../../../src/components/practice/CopyLog.tsx) at its end.

The tutoring skill's `progress.mjs` reads this text. If you change its format, change both, and keep reading older logs.

## Rules

- **Never change what a saved field means, its name or its number.** Learners' devices hold this data and nothing can restore it. Add a field instead.
- **Save IDs, counts and timestamps,** not texts or files.
- **Identify items by something stable,** never by position, and cope with an ID that no longer exists.
- **Restarting never resets the counters.**
- **Wait until `status` isn't `"loading"`** before you show a starting point that depends on progress.
