# Saved progress

Progress lives only in the browser (IndexedDB) of the device it was made on. The learner gives a tutor their results by copying the log.

## Rules

- **The logs of the last attempt decide everything.** Never save counters, the order of the items or the current place: work them out from the logs.
- **Save IDs, results and timestamps,** not texts or files. What the learner wrote is the exception, such as an answer or a program.
- **Identify items by something stable,** never by position, and cope with an ID that no longer exists.
- **During the beta, saved fields can change in place,** without `reserved` or a new version. If learners lose progress by it, tell the owner.

## How it works

Every type saves the same message, [Progress](../../../../proto/exercises/progress/v1/progress.proto), under the exercise's `key` with `.v1` at the end:

```json
{
  "id": "es.beginner.food",
  "attempts": [
    {
      "startedAt": "2026-05-01T10:00:00Z",
      "logs": [
        {
          "timestamp": "2026-05-01T10:00:12Z",
          "result": "RESULT_SUCCESS",
          "typed": { "itemId": "milk", "text": "la leche" }
        },
        { "timestamp": "2026-05-01T10:00:20Z", "finished": {} }
      ]
    }
  ]
}
```

A view reads and adds logs with [useProgress()](../../../../src/hooks/useProgress.ts), and ends the attempt with `finish()`, `<SeeResults />` or `<Finished />`. What works on logs of any type is in [progress.ts](../../../../src/utils/progress.ts).

## Log something new

1. Add a message to `logs.proto` beside the type's content, and to the `data` oneof of `Log`.
2. Give it a `result` only if it's graded. `SUBMITTED` is right work the tutor should still read, such as a program. `DRAFT` is work in progress. **Copy log** leaves out `SUCCESS` and `DRAFT`, to save the tutor's tokens.
3. If only the latest one matters, such as a place, add it to `replaced` in `progress.ts`.
4. If it's about an item, add it to `itemOf` and `answerOf`, so that the summary counts it.
5. Teach the tutoring skill's `progress.mjs` to read it: `graded` or `done`.
