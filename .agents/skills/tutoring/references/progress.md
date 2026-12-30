# Progress tracker: set-up and problems

The daily use of `progress.mjs` is in the [tutoring skill](../SKILL.md). `$P` below is `node .agents/skills/tutoring/scripts/progress.mjs`.

## The store

```text
progress/
  config.json            where the course data and exercise content are
  INDEX.tsv              generated: one row per course, with the pending exercise
  <lang>/rules.tsv       the fixed list of rules for a language
  <lang>/<level>/
    events.jsonl         every answer, judgement and decision; append only, the source of truth
    STATE.md             generated: weak skills, rules, reviews due and topics
  legacy/                hand-written files from before the tracker
```

A reminder can read the pending exercise from `INDEX.tsv`, without a model. A decision saved with `decide` is then in the next one: never put a link in the reminder itself. If it fails, run `$P check`.

## Set up in this repository

```bash
$P init --lang <languages>   # creates progress/ and each language's rule list; safe to repeat
$P legacy <course>          # only if there was an old log.tsv: imports its scores
```

`init` moves older hand-written files to `progress/legacy/`. If the learner still has earlier logs, import them oldest first; each round is dated by its own answers. Without logs, record what they or older notes say: `$P claim <course> "word:la mesa" weak --why "learner said so"`.

## Set up in another project

Copy `progress.mjs` and pass the paths:

```bash
node progress.mjs init --dir progress --lang fr --course-data src/courses.ts --content content
```

Leave out the last two options if there is no app, and add answers yourself, right ones included:

```bash
$P add fr/a1 <<'JSON'
[{"expected": "le pain", "answer": "la pain", "outcome": "mistake", "topic": "food"},
 {"expected": "le lait", "answer": "le lait", "outcome": "correct", "topic": "food"}]
JSON
```

Use `--dir` or `PROGRESS_DIR` when the store isn't in `progress/` at the project's root. A language's rule list starts as a copy of `data/courses/<language>/rules.tsv`, if there is one, or empty.

## When something's wrong

- **"No exercise is called …":** it was renamed. Pass `--route <route>`.
- **"Round n differs from the one already saved":** the log is incomplete, or the app's progress was reset. Only for a reset, follow the message and add `--history 2`. Logs in JSON don't need it: the tracker sees by itself that progress started over.
- **"covers 6 of 12 items":** the round wasn't finished. The score is saved; the right answers come with the finished log.
