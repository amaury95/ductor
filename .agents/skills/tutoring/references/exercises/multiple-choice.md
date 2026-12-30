# Multiple choice

One question at a time, with one correct option. The answer shows right after each choice, with a note on every option, and a missed question comes back. For judging: what to do in a situation, whether a claim holds, what a word means.

```bash
node .agents/skills/tutoring/scripts/add-multiple-choice.mjs es/beginner/food/questions-1 --title "At the café" <<'JSON'
{
  "instructions": "Pick the best reply.",
  "items": [
    {
      "id": "waiter-asks",
      "context": "The waiter asks: \"¿Algo más?\"",
      "prompt": "You want nothing else. What do you say?",
      "options": [
        { "text": "No, gracias.", "correct": true, "note": "Short and polite." },
        { "text": "De nada.", "note": "This answers \"gracias\"." },
        { "text": "Mucho gusto.", "note": "This is for meeting someone." }
      ],
      "note": "¿Algo más? means \"Anything else?\""
    }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `instructions` | Optional. Shown above every question |
| `id` | Optional: made from the context or prompt. Permanent |
| `context` | Optional. What the question is about: a situation, a claim, a sentence |
| `prompt` | The question |
| `options` | Two or more. Exactly one has `"correct": true`; leave it out of the others. `note` says why the option works or not |
| `note` | Optional. The rule or principle behind the answer, and its source |

- **Options appear in a random order.** Never write "the first answer".
- **Don't let the right option give itself away:** it shouldn't be the longest, and each wrong one should be a mistake people really make.
- Choosing never makes a skill solid in the progress tracker. Follow it with typing.
