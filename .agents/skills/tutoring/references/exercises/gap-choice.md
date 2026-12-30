# Gap choice

A text in which every gap has its own options. The learner fills the gaps in any order and can change them. Nothing is graded until all are filled and they press **Reveal answers**. For grammar in context, exam-style texts and sentences that differ in one point.

```bash
node .agents/skills/tutoring/scripts/add-gap-choice.mjs es/beginner/places/gaps-1 --topic-title "Places" --title "Ser or estar?" <<'JSON'
{
  "instructions": "Choose the right verb.",
  "text": "Madrid {{city}} una ciudad.\n\nEl café {{cup}} en la mesa.",
  "gaps": [
    { "id": "city", "prompt": "What is it?", "options": ["es", "está"], "answer": "es", "note": "ser says what something is." },
    { "id": "cup", "prompt": "Where is it?", "options": ["es", "está"], "answer": "está", "note": "estar says where something is." }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `instructions` | Optional. Shown above the text |
| `text` | One `{{gap-id}}` marker for every gap. Separate sentences are paragraphs of their own: put `\n\n` between them |
| `gaps` | In the order of the text |
| `id` | Lower-case letters, digits and `-`. Permanent |
| `prompt` | Optional. A question that helps to choose. Give one to every sentence that would otherwise have two right answers |
| `options` | Two or more different texts, shown in a random order |
| `answer` | One of the options |
| `note` | Optional. Why the answer fits, shown after the reveal |

If all gaps should share one list, use [gap bank](gap-bank.md).
