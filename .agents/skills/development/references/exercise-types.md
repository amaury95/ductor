# Exercise types

A type is a message in `proto/exercises/` and a view that receives it. Its fields are explained in the tutoring skill's [guides](../../tutoring/references/exercises.md).

From route to screen: `content/<route>.json` is downloaded once and kept offline → [assignment.ts](../../../../src/utils/assignment.ts) turns it into an `Assignment` → [Assignment.tsx](../../../../src/exercises/Assignment.tsx) shows the view for its type → the view logs what the learner does ([saved-progress.md](saved-progress.md)).

## What must stay

- **All types:** what the learner sees follows from the logs of their last attempt. A finished attempt shows the same [Summary](../../../../src/components/Summary.tsx) for every type. It takes no props, and only it has **Copy log**, **Try again** and **Next exercise**. **Try again** starts a new attempt and keeps the earlier ones. Only a book's place and an unsolved program's code carry over.
- **Typing:** answers must match exactly, except for whitespace and Unicode form. A wrong one is compared word by word with the first accepted answer.
- **Multiple choice:** the answer shows right after each choice.
- **Gap choice and gap bank:** nothing shows whether an answer is right until every gap is filled and the learner presses **Reveal answers**.
- **Concept cards:** the learner says **OK** or **I don’t know** before the card turns over. After **OK** the back offers **Next** and **Missed**; after **I don’t know** only **Next**, which counts as a pass.
- **Coding:** **Run** and **Run tests** save nothing. **Submit** logs the code with every test's verdict, time and memory, and opens the summary. The editor refuses pasted text and suggests nothing. Phones show only the problem and don't load Python.
- **Audio and book:** they continue where the learner stopped.

## Add a type

1. **Describe it** in `proto/exercises/<topic>/v1/<type>.proto`, with every message at the top level and names that are unique in the topic.
2. **Add it to the `content` oneof** in [assignment.proto](../../../../proto/assignment/v1/assignment.proto), then lint and generate.
3. **Write the view** in `src/exercises/`. Its only prop is the message: see [ExplanationExercise.tsx](../../../../src/exercises/ExplanationExercise.tsx) for a short one.
4. **Add a case** in `Assignment.tsx`. The type check fails until you do.
5. **Log what the learner does,** if they do something.
6. **Teach the progress tracker** to read it: `readContent` and the lists of types in the tutoring skill's `progress.mjs`.
7. **Add a script and a guide** to the tutoring skill, with a working example, and a row in the table of its `exercises.md`. The scripts' test fails until the type has both.
8. **Create an exercise** of the type and try it.

Deploy the view before any content that uses it: older versions can't show it.

## Writing a view

- **Look at what views share first:** `components/practice/`, `components/media/`, [practice.ts](../../../../src/utils/practice.ts) and `useSeed()`, which keeps a random order the same while the exercise is open.
- **Render `Layout.Body`,** and `Layout.Footer` for actions that stay at the bottom. The page already has the title.
- **Keep the input, Pass and the feedback together** in the card.
- **Optional and nested fields can be `undefined`.** Lists are always arrays, but may be empty.
- **Nothing needs resetting between exercises:** the view mounts again for each one.
- **Don't wrap HeroUI buttons in `Layout.SidebarAction`:** it stops the click. Call `useLayout().setSidebarOpen(false)` from `onPress`.
- **Load media with `Content.Data`.** The sidebar's download button saves only the exercise's JSON, so media that must work offline needs its own button, built on `useDownload` as in `components/media/`.
- **Check the book reader after upgrading `foliate-js`.** Its API isn't stable, so its version is pinned and [foliate.d.ts](../../../../src/foliate.d.ts) declares what we use.
