# Concept cards

The learner recalls an idea and presses **OK** or **I don’t know**. The card turns over to show the answer. After **OK** they go on with **Next**, or with **Missed** if they were wrong. **I don’t know** counts as a pass. A card leaves after the first right answer; a missed or passed one comes back soon. For rules, definitions and key ideas, and for a first look at new words.

```bash
node .agents/skills/tutoring/scripts/add-concept-cards.mjs es/beginner/food/cards-1 --title "Key ideas" <<'JSON'
{
  "intro": "Say the answer before you reveal it.",
  "cards": [
    {
      "id": "adjective-place",
      "prompt": "Where does an adjective usually go in Spanish?",
      "answer": "After the noun, and it agrees with it in gender and number.",
      "example": "una sopa caliente"
    }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `intro` | Optional. Shown above the cards |
| `id` | Optional: made from the prompt. Permanent |
| `prompt` | The cue, as a question |
| `answer` | The idea, in one or two sentences |
| `example`, `source` | Optional. A concrete example, and where the idea comes from |
| `image` | Optional. A picture shown with the prompt: see [Pictures](../exercises.md#pictures) |

**For new words,** `prompt` is the word in the learner's language, `answer` the word exactly as later typing exercises expect it, and `example` a short sentence. The tracker then links the card to those exercises.

**Look for a picture for every card** where one makes the idea clearer or easier to remember: a thing, a place, an action, or something you can see in a drawing or diagram. Use only free sources, which today means Wikimedia Commons: the script refuses any other address. If you find no good one, leave it out. [Pictures](../exercises.md#pictures) says how to find and check one.

To practise an answer that has an exact form, use [typing](typing.md): the app grades it, so the result is better evidence.
