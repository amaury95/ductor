# Exercise types

A type is a message in the schema and a React view that receives it. Its fields, for people who write exercises, are in the tutoring skill's [guides](../../tutoring/references/exercises.md).

## What the views do

Keep these behaviours when you change a view:

- **All:** what the learner sees follows from the logs of their last attempt (see [saved-progress.md](saved-progress.md)). A finished attempt shows the same page for every type, [Summary](../../../../src/components/Summary.tsx), in place of the exercise. Only that page has **Copy log**, **Try again** and **Next exercise**. It takes no props and knows only what the last attempt's logs say. A view opens it with `<SeeResults />`, `<Finished />` or `finish()`. Random order comes from `useSeed()`, so it holds while the exercise is open.
- **Typing:** answers must match exactly, except for whitespace and Unicode form. A wrong answer is compared word by word with the first accepted one. German near misses are named (capitals, article, umlauts, ß), and a noun on its own shows its article in its gender colour. `language` chooses the special-letter buttons.
- **Multiple choice:** the answer shows right after each choice. Keys 1–9 pick an option.
- **Gap choice and gap bank:** nothing shows whether an answer is right until every gap is filled and the learner presses **Reveal answers**. What was filled in is saved. An unknown marker stays visible as text.
- **Concept cards:** the learner says **OK** or **I don’t know** before the card turns over. After **OK** the back offers **Next** and **Missed**, and after **I don’t know** only **Next**, which counts as a pass. Nothing is saved until then.
- **Coding:** Python runs in the browser with [Pyodide](https://pyodide.org), in a worker that loads only when a coding exercise is open ([src/python/](../../../../src/python/)). A program that passes the time limit is stopped by ending the worker, which then loads again. **Run** uses the learner's input and **Run tests** the exercise's tests, and neither is saved. **Submit** runs the tests, each once more to measure memory, and logs the code with every test's verdict, time and memory. This ends the attempt, so the summary opens. **Try again** keeps the code until the problem is solved, and then clears it. The editor refuses pasted text and suggests nothing. Phones show only the problem and don't load Python.
- **Audio:** saves the place every 5 seconds and on pause, and continues from there. The end of the recording ends the attempt.
- **Book:** [foliate-js](https://github.com/johnfactotum/foliate-js) shows the EPUB. Its API isn't stable and it has no types, so the version is pinned and [foliate.d.ts](../../../../src/foliate.d.ts) declares what we use: check the reader after an upgrade. The place is saved as an EPUB CFI, and as a page of 1,500 bytes, which is the same on every device.

**Try again** starts a new attempt, and the earlier ones stay. A book goes on where the learner stopped, and an unsolved program with its code. Everything else starts over.

## Add a type

These steps add a hypothetical `words` type.

1. **Describe it** in `proto/exercises/<topic>/v1/words.proto`, with every message at the top level. Message names are unique within a topic.

   ```proto
   syntax = "proto3";

   package exercises.study.v1;

   // A list of words with translations.
   message Words {
     repeated Word words = 1;
   }

   message Word {
     string word = 1;
     string translation = 2;
   }
   ```

2. **Add it to the `content` oneof** in [assignment.proto](../../../../proto/assignment/v1/assignment.proto) with the next free number, then run `npm run proto:lint` and `npm run proto:generate`.
3. **Write the view** in `src/exercises/WordsExercise.tsx`. Its only prop is the message:

   ```tsx
   import type { ExerciseProps } from "@/content/types";
   import type { Words } from "@/gen/exercises/study/v1/words_pb";

   import { Layout } from "@amauryuh/ui";

   export default function WordsExercise({ content }: ExerciseProps<Words>) {
     return (
       <Layout.Body className="flex-col">
         <ul className="mx-auto w-full max-w-2xl px-4 sm:px-8">
           {content.words.map((item) => (
             <li key={item.word}>
               <span className="font-word">{item.word}</span> {item.translation}
             </li>
           ))}
         </ul>
       </Layout.Body>
     );
   }
   ```

4. **Add a case** in [Assignment.tsx](../../../../src/exercises/Assignment.tsx). The type check fails until every type has one.
5. **Save progress and log activity,** if the learner does something: see [saved-progress.md](saved-progress.md).
6. **Teach the progress tracker** to read it: `readContent` and the lists of types in the tutoring skill's `progress.mjs`.
7. **Add a script and a guide** to the tutoring skill: `scripts/add-words.mjs` and `references/exercises/words.md` with a working example, and a row in its table. The scripts' test fails until the type has both.
8. **Create an exercise** of the type and try it.

Deploy the view before any content that uses it: older versions show "This app can't show this exercise yet."

## How views fit into the page

- **Render `Layout.Body`,** and `Layout.Footer` for actions that stay at the bottom. The task page already has the top bar with the title.
- **In practice views, keep the input, Pass and the feedback together in the card.**
- **Optional and nested fields can be `undefined`.** Lists are always arrays, but may be empty.
- **Nothing needs resetting between exercises:** the task page mounts the view again for each `key`.
- **Don't wrap HeroUI buttons in `Layout.SidebarAction`:** they stop the click. Call `useLayout().setSidebarOpen(false)` from `onPress`.

Before you write something, look at what views already share:

- [practice.ts](../../../../src/utils/practice.ts): the queue and retry rules, answer matching, and the word diff
- [components/practice/](../../../../src/components/practice/): the card that turns over, progress, headings, answer comparison, letter keys, footer, round end, gaps, and **See results**, which ends the attempt
- [components/media/](../../../../src/components/media/): the card that downloads a file and the button that deletes it
- [SeedProvider.tsx](../../../../src/providers/SeedProvider.tsx) and [sortBySeed.ts](../../../../src/utils/sortBySeed.ts): a random order that stays the same between renders
- [LoadingBody.tsx](../../../../src/components/LoadingBody.tsx): the spinner while saved progress loads

## Media

Load files with `Content.Data`. The sidebar's download button saves only the exercise's JSON, so a view whose media must work offline needs its own download button, as `audio` and `book` have, built on `useDownload`.

```tsx
import { Content, type Audio } from "@amauryuh/data";

<Content.Data<Audio> from={`${import.meta.env.BASE_URL}content/${path}`}>
  {(audio) => <audio controls src={audio.url} />}
</Content.Data>;
```
