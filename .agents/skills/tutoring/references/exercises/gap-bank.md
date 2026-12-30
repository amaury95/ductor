# Gap bank

A text whose gaps are filled from one shared bank of options, each used at most once. Graded all at once, like [gap choice](gap-choice.md). For vocabulary in context and exam-style word banks.

```bash
node .agents/skills/tutoring/scripts/add-gap-bank.mjs es/beginner/food/bank-1 --title "My morning" <<'JSON'
{
  "instructions": "Use each word once. Two are left over.",
  "text": "Por la mañana {{drink}} un café y {{eat}} pan. Después {{go}} al trabajo.",
  "options": ["bebo", "como", "voy", "duermo", "leo"],
  "gaps": [
    { "id": "drink", "answer": "bebo", "note": "beber: yo bebo" },
    { "id": "eat", "answer": "como" },
    { "id": "go", "answer": "voy" }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `instructions` | Optional. Shown above the text |
| `text` | One `{{gap-id}}` marker for every gap |
| `options` | The bank: every answer, and some options that fit nowhere. Shown in a random order |
| `gaps` | In the order of the text: `id`, `answer` and an optional `note`, shown after the reveal |

- No two gaps have the same answer.
- Check that each option fits only one gap. If two could be swapped, change the text.
