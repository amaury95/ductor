# Creating an exercise

Each type has a script. It checks the exercise, writes `content/<route>.json` and adds it to the end of its topic. If a check fails, it says what to fix and writes nothing.

| Goal | Type and script |
|---|---|
| Produce a word, sentence or result | [typing](exercises/typing.md) |
| Judge a situation, claim or meaning | [multiple-choice](exercises/multiple-choice.md) |
| Choose the form that fits a text, with options for each gap | [gap-choice](exercises/gap-choice.md) |
| Place words from one shared list in a text | [gap-bank](exercises/gap-bank.md) |
| Solve a problem with a Python program | [coding](exercises/coding.md) |
| Recall an idea and grade yourself | [concept-cards](exercises/concept-cards.md) |
| Read a lesson | [explanation](exercises/explanation.md) |
| Learn an alphabet | [letters](exercises/letters.md) |
| Listen to a recording | [audio](exercises/audio.md) |
| Read a book | [book](exercises/book.md) |

**Read the type's guide first:** it has the fields, writing tips and an example. If no type fits, use the closest or ask the owner.

```bash
node .agents/skills/tutoring/scripts/add-<type>.mjs <route> --title "…" <<'JSON'
…
JSON
```

| Option | Use |
|---|---|
| `--dry-run` | Check everything and print the result, without writing |
| `--topic-title "…"` | Create the topic, if the course doesn't have it yet |
| `--topic <id>` | Put it in another topic than the one in the route |
| `--language <code>` | The language of the texts, if it isn't the first part of the route |
| `--key <key>` | Where progress is saved: the route with dots, unless the course file asks for another |
| `--replace` | Overwrite an exercise that was never published |

## Writing rules

- **Correct and unambiguous.** Check every answer yourself, and compute numbers with a script.
- **Your own words.** Paraphrase sources and cite them ([how to search the books](books.md)). Use only media we have the rights to.
- **Words as they should be learned:** nouns with their article, in the language's own script. Explain in the language the learner reads best.
- **IDs are permanent,** because progress is saved under them. Use a meaningful one or leave it out, but never a number.

## Order

Learners do a course in its order. **Next exercise** opens the one that follows. The home page opens the course you last added to or decided on, at the exercise after the last finished one. If your choice is one they already finished, only the link in your reply leads to it.

## Pictures

Typing items and concept cards take an optional `image`, the address of a picture on Wikimedia Commons. **Add one to each word you can photograph,** and leave it out for abstract words and grammar.

1. List the pictures of a Wikipedia article about the word. Any language's Wikipedia works: change `en`.

   ```bash
   curl -sfG --retry 5 https://en.wikipedia.org/w/api.php --data-urlencode "titles=Breakfast" \
     -d "action=query&redirects=1&generator=images&gimlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json&formatversion=2" \
     | jq -r '.query.pages[].imageinfo[0].thumburl | split("?")[0] | select(contains("/commons/"))'
   ```
2. Download the likely ones to a temporary folder and **look at each before you use it.**
3. Use the address as it was printed.

A good picture shows the one thing that is asked, large and in an everyday form, without text that gives the answer away. The prompt must make sense without it, because pictures don't load offline.

## Publishing

`publish.mjs` checks the content, encrypts it, builds the app and deploys it. It refuses when the app itself has uncommitted changes: then ask the owner. You don't need to check the live site. To try an exercise first, run it with `--no-deploy`, then `npm run preview`.

## Changing a published exercise

Each device downloads an exercise once and keeps it. So add the new version under a new route, such as `typing-1b`, and keep the old file and course entry. Give it the old `--key` if the learner's progress should carry over.
