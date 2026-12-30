# Letters

An alphabet, one letter at a time, with a grid to jump between letters. Every course needs it once at most.

```bash
node .agents/skills/tutoring/scripts/add-letters.mjs es/beginner/alphabet/letters --topic-title "The alphabet" --title "Letters" <<'JSON'
{
  "letters": [
    {
      "upper": "Ñ",
      "lower": "ñ",
      "name": "eñe",
      "sound": "ny in canyon",
      "example": { "word": "la mañana", "translation": "morning" }
    }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `upper` | Permanent and unique: progress is saved under it |
| `lower` | The small letter |
| `name` | The letter's name in the language itself |
| `sound` | In English, shown as "Sounds like …" |
| `example` | `word`, with its article, and `translation` |

List the letters in alphabet order.
