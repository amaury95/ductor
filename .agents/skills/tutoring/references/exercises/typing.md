# Typing

The learner reads a prompt, types the answer from memory, then the card turns over to show whether it was right, the accepted answers and the note. For words, phrases, whole sentences and short computed results, in any language. This is the main practice type: producing an answer teaches more than recognising it.

```bash
node .agents/skills/tutoring/scripts/add-typing.mjs es/beginner/food/typing-1 --title "Food" <<'JSON'
{
  "instructions": "Capital letters and punctuation count.",
  "items": [
    {
      "id": "breakfast",
      "prompt": "breakfast",
      "answers": ["el desayuno"],
      "hint": "Noun with article",
      "note": "El desayuno es a las ocho.",
      "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Petit_dejeuner.jpg/500px-Petit_dejeuner.jpg"
    },
    {
      "id": "want-a-soup",
      "prompt": "I would like a soup.",
      "answers": ["Quiero una sopa.", "Quiero una sopa"],
      "hint": "Complete sentence",
      "note": "La sopa está caliente."
    }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `language` | The answers' language. Comes from the route; set it only when it differs. It also chooses the special-letter buttons |
| `instructions` | Optional. Shown above every item |
| `items` | Asked in this order, so contrasts can sit side by side |
| `id` | Optional: made from the first answer. Permanent |
| `prompt` | A word, a sentence or a situation. The log shows it, so it must make sense without the hint |
| `answers` | Every accepted answer, the main one first. Nouns include their article |
| `hint` | Optional, shown before answering: word type, function or register. Never the answer |
| `note` | Optional, shown after an attempt, in the answers' language: an example, a pattern or a worked solution |
| `image` | Optional. A picture shown with the prompt: see [Pictures](../exercises.md#pictures) |

- **Answers are matched exactly.** Capitals and punctuation count. If the final full stop isn't what you test, list the sentence with and without it.
- **List only real alternatives** a learner at this level could mean, each one consistent with the note.
- **Make each prompt point to one answer.** An ambiguous cue counts as a mistake the learner didn't make.
- **Nouns on their own are singular** where the article shows the gender, because the app colours it.
- Negative numbers are accepted with both minus signs automatically.
- An item leaves the round after two right answers with others in between; a miss comes back soon.
