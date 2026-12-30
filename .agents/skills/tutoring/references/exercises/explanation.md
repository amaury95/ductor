# Explanation

A lesson to read, with **Mark as read** at the end. The input is the lesson itself, in Markdown.

```bash
node .agents/skills/tutoring/scripts/add-explanation.mjs es/beginner/food/explanation-1 --title "Ordering" <<'MARKDOWN'
Use `quiero` to say what you **want**.

| Person | Form |
|---|---|
| `yo` | `quiero` |
| `tú` | `quieres` |

- `Quiero un té, por favor.` I want a tea, please.

## Key points

- The `e` of `querer` becomes `ie`.
MARKDOWN
```

- **Markdown:** headings, lists, tables, quotes, links, bold and italic. The page already shows the title, so start with the text.
- **`Inline code` marks words in the language being learned.** They're shown in the word font and read out in that language. Don't use it for anything else.
- The language comes from the route; set another with `--language <code>`.
- Teach one bounded point, in English at the learner's level, with correct and natural examples.
