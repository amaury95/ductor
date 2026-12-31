# Creating exercises

Each type has a script. It checks the exercise, writes `content/<route>.json` and adds it to the course in `src/data/course.ts`. Never write these two by hand.

## Choose a type

| Goal | Type | Script |
|---|---|---|
| Produce a word, sentence or result | [typing](exercises/typing.md) | `add-typing.mjs` |
| Judge a situation, claim or meaning | [multiple choice](exercises/multiple-choice.md) | `add-multiple-choice.mjs` |
| Choose the form that fits a text, with options for each gap | [gap choice](exercises/gap-choice.md) | `add-gap-choice.mjs` |
| Place words from one shared list in a text | [gap bank](exercises/gap-bank.md) | `add-gap-bank.mjs` |
| Solve a problem with a Python program | [coding](exercises/coding.md) | `add-coding.mjs` |
| Recall an idea and grade yourself | [concept cards](exercises/concept-cards.md) | `add-concept-cards.mjs` |
| Read a lesson | [explanation](exercises/explanation.md) | `add-explanation.mjs` |
| Learn an alphabet | [letters](exercises/letters.md) | `add-letters.mjs` |
| Listen to a recording | [audio](exercises/audio.md) | `add-audio.mjs` |
| Read a book | [book](exercises/book.md) | `add-book.mjs` |

Read the type's guide before you write one: it has the fields, writing tips and an example. `--help` prints the same guide.

If no type fits, don't build one. Use the closest, or ask the owner.

## Run the script

```bash
node .agents/skills/tutoring/scripts/add-<type>.mjs <language>/<level>/<topic>/<exercise> --title "…" [options] <<'JSON'
…
JSON
```

Quote `'JSON'` as shown, so the shell leaves the text alone.

| Option | Use |
|---|---|
| `--title "…"` | The name in the sidebar. Required, except with `--replace` |
| `--dry-run` | Check everything and print the result, without writing |
| `--current` | Also make it the exercise on the home page |
| `--next <route>` | Where **Next exercise** leads, if not to the one that follows in the course. New exercises only |
| `--topic-title "…"` | Create the topic, if the course doesn't have it yet |
| `--topic <id>` | Put it in another topic than the one in the route |
| `--replace` | Overwrite an exercise that was never published. Keeps its key and title |
| `--key <key>` | Progress is saved under the key, which is the route with dots. Set it only to carry progress over to a new route, or if the course file asks for its own keys |
| `--language <code>` | The language of the texts, if it isn't the first part of the key |
| `--file <path>`, `--intro "…"` | Audio and books only |

A new exercise goes at the end of its topic, so add the exercises of a topic in teaching order. A new course or level needs the owner, and the [course-design skill](../../course-design/SKILL.md).

If a check fails, the script says what to fix and writes nothing.

## The next exercise

At the end of an exercise, **Next exercise** opens the one that follows in the course, also across topics. The last one of a course has no button.

**For every new exercise, decide where it should lead.** If that isn't the one that follows, such as when a repeat of an earlier exercise should lead back to the current topic, set it with `--next <route>`. That exercise must exist already, so add it first. Leave exercises that are already in the course as they are.

## The home page

It shows the exercise with the latest date. Set it with `--current`, or later:

```bash
node .agents/skills/tutoring/scripts/set-current.mjs <route>
```

Only the exercise the learner should do now gets a date. Leave the others blank.

## Writing rules for every type

- **Correct and unambiguous.** Check every answer yourself. Compute numbers with a script.
- **Teach before testing,** and mix in weak and due skills from the course's brief.
- **IDs are permanent:** progress is saved under them. Give an item a meaningful ID, or let the script make one. Never number them by position.
- **Words as a learner should learn them:** nouns with their article, in the language's own script. Explanations are in the language the learner reads best.
- **Original text.** Paraphrase sources and cite them. Publish only media we have the rights to.

The course file, `content/<language>/COURSE.md`, adds the course's own rules. Where the two differ, it wins.

## Pictures

Typing items and concept cards take an optional `image`: the address of a picture on Wikimedia Commons, where everything is free to use. The app shows it above the prompt, and links to its author and licence on the back of the card. **Add one to each word you can photograph,** such as a thing, a place or an action. Leave it out for abstract words and grammar.

1. List the pictures of a Wikipedia article about the word. Any language's Wikipedia works: change `en`.

   ```bash
   curl -sfG --retry 5 https://en.wikipedia.org/w/api.php --data-urlencode "titles=Breakfast" \
     -d "action=query&redirects=1&generator=images&gimlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json&formatversion=2" \
     | jq -r '.query.pages[].imageinfo[0].thumburl | split("?")[0] | select(contains("/commons/"))'
   ```

2. Download the likely ones to a temporary folder and **look at each before you use it.** The first picture of an article is often a special case, such as a museum piece.
3. Use the address as it was printed.

A good picture shows the one thing that is asked, large and in an everyday form. It has no text that gives the answer away. The prompt must still make sense without it, because the picture doesn't load offline.

## Publish

```bash
node .agents/skills/tutoring/scripts/publish.mjs
```

It runs the content tests, encrypts the content, builds and deploys, and stops at the first failure. Deploying puts the whole app live, so it refuses when the app has uncommitted changes: then ask the owner, and don't commit them yourself.

- The deployed content is `public/content`, an encrypted copy. Never edit it by hand.
- Don't open the live site to check it.
- To try an exercise first, run `node .agents/skills/tutoring/scripts/publish.mjs --no-deploy`, then `npm run preview`.

## Changing a published exercise

Each device downloads an exercise once and keeps it, so **learners never receive edits**. Add the new version under a new route, such as `typing-1b`, and keep the old file and course entry:

- **Same `--key`** if the learner's progress should carry over.
- **No `--key`** if the old progress no longer makes sense.

Never rename, move or delete a published exercise.

## The file format

`{ "key": …, "<type>": { … } }`, as [assignment.proto](../../../../proto/assignment/v1/assignment.proto) defines it.
