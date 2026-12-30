# The first content format

Files are moving, course by course and with the owner's approval, from `{ key, kind, data }` to `Assignment` JSON: `{ key, "<type>": { … } }`. New exercises already use the new one. [assignment.ts](../../../../src/content/assignment.ts) reads both, and so does the tutoring skill's `progress.mjs`.

```bash
node .agents/skills/development/scripts/convert-assignments.mjs content/<folder>
```

- **Back up the folder first:** `content/` isn't in git.
- **Converted files keep their route and key.** A device that already has the old file keeps it, and shows the same exercise.
- **An app version from before the schema can't show a converted file,** so deploy the app with it.
- Remove the first format's code once no course uses it.

## How old kinds map to types

| First format | Type | Fields |
|---|---|---|
| `explanation`, `letters`, `audio`, `book`, `concept-cards` | The same | The same. The language is the first part of `key` |
| `vocabulary-production` | `typing` | `words` → `items`, `english` → `prompt`, `type` → `hint`, `context` → `note` |
| `prompted-recall` | `typing` | `answerHint` → `instructions`, `context` → `note`. `direction`, `answerLabel` and `letters` are dropped |
| `typed-production` | `typing` | `intro` → `instructions`, with the items' `context` if they all share it (otherwise it joins `prompt`), `label` → `hint`, `pattern` and `tip` → `note` |
| `scenario-choice` | `multiple-choice` | `intro` → `instructions`, `situation` → `context`, `feedback` → an option's `note`, `principle` and `source` → `note`. Only `best` is correct. An item without `prompt` gets "What do you do?" |
| `cloze-choice` with `bank` | `gap-bank` | `passage` → `text`, `bank` → `options`, `explanation` → `note` |
| `cloze-choice` without `bank` | `gap-choice` | `passage` → `text`, or the items' sentences become one text. A sentence without `{{gap}}` gets one after it. `explanation` → `note`. `completedText` is dropped |
