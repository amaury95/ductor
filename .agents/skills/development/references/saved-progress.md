# Saved progress

Progress lives only in the browser (IndexedDB) of the device it was made on. Nothing merges it between devices. The learner gives a tutor their results by copying the log.

## What is saved

Every type saves the same message, [Progress](../../../../proto/exercises/progress/v1/progress.proto), as its JSON:

```json
{
  "id": "de.a1.food",
  "attempts": [
    {
      "startedAt": "2026-05-01T10:00:00Z",
      "logs": [
        {
          "timestamp": "2026-05-01T10:00:12Z",
          "result": "RESULT_SUCCESS",
          "typed": { "itemId": "milk", "text": "die Milch" }
        },
        { "timestamp": "2026-05-01T10:00:20Z", "finished": {} }
      ]
    }
  ]
}
```

**The logs of the last attempt decide what the learner sees.** Half-way through, the view continues from them. Once the last log is `finished`, [Assignment.tsx](../../../../src/exercises/Assignment.tsx) shows [Summary](../../../../src/components/Summary.tsx) instead of the exercise. **Try again** adds an empty attempt. Counters, the order of the items and the current place are never saved, because they follow from the logs.

`Assignment` stores it under the exercise's `key` with `.v1` at the end. Nothing is stored until the learner does something.

## Use it in a view

```tsx
const { logs, add } = useProgress();
const last = latest(logs, "letterViewed")?.letter;

const open = (letter: string) =>
  add({ data: { case: "letterViewed", value: { letter } } });
```

[useProgress()](../../../../src/exercises/useProgress.ts) returns:

- `logs`: those of the last attempt. `attempts` has all of them
- `add(...logs)`: adds to the last attempt, shows the result at once and saves in the background. An attempt that is finished stays as it is
- `finish()`: ends the attempt, which opens the summary. `<SeeResults />` and `<Finished />` do this for you
- `retry()` and `finished`: for the summary and `Assignment`

The views render only once progress has been read, so they need no loading state for it.

[progress.ts](../../../../src/exercises/progress.ts) has what works on logs of any type, such as `latest` and `countResults`. What only one kind of exercise works out is in a file of its own: `itemsLeft` in [practice.ts](../../../../src/exercises/practice.ts), `gapAnswers` in [gaps.ts](../../../../src/exercises/gaps.ts) and `savedCode` in [coding.ts](../../../../src/exercises/coding.ts).

## Log something new

1. Add a message for it to `logs.proto` beside the type's content, and add it to the `data` oneof of `Log` with the next free number.
2. Give it a `result` only if it's graded. `SUBMITTED` is for right work that the tutor should still read, such as a program: the copied log leaves out `SUCCESS`. `DRAFT` is for work in progress, which it leaves out too.
3. If only the latest one matters, such as a place, add it to `replaced` in `progress.ts`.
4. If it's about an item, add it to `itemOf` and `answerOf`, so the summary counts it.
5. Teach the tutoring skill's `progress.mjs` to read it: `graded` or `done`.

[CopyLog](../../../../src/components/practice/CopyLog.tsx) copies this JSON without right answers and drafts, to save the tutor's tokens. So the tracker sees every other log you add.

## Rules

- **During the beta, saved fields can change.** Change or remove them in place, without `reserved` or a new version. The app ignores fields it doesn't know, but progress saved under an old name or meaning can be lost: tell the owner when a change does that.
- **Save IDs, results and timestamps,** not texts or files. What the learner wrote is the exception, such as an answer or a program.
- **Identify items by something stable,** never by position, and cope with an ID that no longer exists.
- **Don't save what the logs already say.** Work it out from them.
