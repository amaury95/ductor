---
name: development
description: Change, test, build, commit and deploy the Ductor app itself. Covers the project structure, commands, the Protobuf schema, exercise views, saved progress, content encryption, and the commit and deployment rules. Use when the owner asks for a change to the app, its schema, scripts, skills, dependencies, build or deployment. For exercises and learner progress, use the tutoring skill.
---

# Development

**Only the owner asks for app changes.** An agent that tutors, or an automation, never starts one on its own.

| Read | When |
|---|---|
| [exercise-types.md](references/exercise-types.md) | Adding or changing an exercise type or its view |
| [saved-progress.md](references/saved-progress.md) | Anything that touches what the app saves about a learner |
| [practice-rounds.md](references/practice-rounds.md) | Changing how practice repeats items, and the research behind it |

## Commit and deploy

- **Start clean.** If the tree has finished work from an earlier task, commit it before you start.
- **Leave your changes uncommitted until the owner approves them.** A request for a different task approves them too; a follow-up on the same task doesn't.
- **Push and deploy only when asked.** The exception is publishing course content with the tutoring skill's `publish.mjs`.
- **Never commit** `.env`, `public/content/`, or anything in `content/`, `data/` and `progress/` except their READMEs. Git ignores them all.
- **Use additive changes to fix problems.** No force pushes, hard resets, or stashing work that isn't yours.

To deploy, run `make deploy 2>&1 | grep -v -i key`. It encrypts the content, builds the app and pushes `dist` to `buildlanguage/buildlanguage.github.io`, which serves https://buildlanguage.github.io. Open tabs keep the old version until they are reloaded.

## Commands

```bash
npm install              # exact versions; lock files are ignored
cp .env.example .env     # the owner adds the password for `make encrypt`
npm run dev
```

Run all of these after a change. They don't depend on each other, except that `proto:generate` comes first:

```bash
npm run proto:lint && npm run proto:generate   # only after changing a .proto file
npx tsc --noEmit -p .
npx eslint src
npm run build
node --test "src/**/*.test.mjs" ".agents/skills/**/*.test.mjs"
```

Then look at the change in the browser, on desktop and phone widths. Try an exercise of every type you touched.

## Structure

```text
proto/                     exercise types, what is saved about them, and Assignment, which holds one of any type
src/gen/                   generated from proto/; committed, never edited
src/data/course.ts         the list of courses, and the types of their data
src/data/courses/          one file for each course: its levels, topics and exercises, changed by the scripts
src/content/               where exercise files are stored on the device, and their type
src/pages/                 one file for each page
src/exercises/             one view for each type, Assignment, which picks the view, and Task, which loads the file
src/python/                runs and tests the programs of coding exercises
src/components/            every other component; practice/, coding/, media/ and sidebar/ group those of one subject
src/providers/             contexts
src/hooks/                 every hook, one file each
src/utils/                 every other helper function, grouped by subject
content/                   the exercises and the course files (*.md), ignored by git
public/content/            their encrypted copy, deployed but ignored by git
data/                      source books and their index, ignored by git
progress/                  the learner's progress, written by the tutoring skill
.agents/skills/            all instructions, without anything about a single course
```

How an exercise gets on screen: the route `<language>/<level>/<topic>/<exercise>` in `src/data/courses/<language>.ts` → `content/<route>.json`, downloaded once and kept offline → [assignment.ts](../../../src/utils/assignment.ts) turns it into an `Assignment` → [Assignment.tsx](../../../src/exercises/Assignment.tsx) renders the view for its type → the view saves progress under the file's `key`, on this device only.

- **Write as little code as possible.** Use a library or something the project has before writing your own. Don't write code for one exercise type if it could work for all.
- **Tests sit beside the code they test,** except checks of the content, which are in `src/data/` because `publish.mjs` runs them. Tests run TypeScript directly in Node, so what they import uses relative paths with `.ts`, and no JSX.
- **Write every context like [NextLinkProvider.tsx](../../../src/providers/NextLinkProvider.tsx):** one file in `src/providers/` with the context, its one-line `use…` hook and its provider.
- **Use HeroUI v3 components** for controls. Text in the language being learned has the `font-word` class.
- **Prefix paths to files in `public/` with `import.meta.env.BASE_URL`.**
- **Keep course content out of the code and the skills.** What is true for one course only belongs in its `content/<language>/COURSE.md` and the `CONTENT.md` of each level, which `make encrypt` keeps out of the published copy.
- **Keep the skills in step.** When a command, type or path changes, update the skill that describes it in the same change.

### Where code goes

These rules follow [React Folder Structure Best Practices](https://www.robinwieruch.de/react-folder-structure/) by Robin Wieruch, with one difference: a hook or helper never stays beside its component, even if nothing else uses it.

- **Keep helpers out of views, components and data files.** A hook goes in `src/hooks/`, any other function in `src/utils/`, in the file for its subject if there is one. Only a constant or function that makes no sense outside its component stays there. Programs of coding exercises are the exception: all of it is in `src/python/`.
- **Imports go one way:** `pages` → `exercises` → `components` → `hooks` and `providers` → `utils`, `python`, `content` and `data`. A file imports from its own row or the ones after it. If it needs something from before, it is in the wrong folder. ESLint checks this.
- **A component used in two places has its own file.** Before writing one, look for one that does almost the same and give it a prop.
- **A small component used only by one other can stay in its file.** Give it its own file, in the folder of its subject, once it has state or effects of its own or the file passes about 200 lines.
- **Complex state and effects go in a hook named for what it does,** like `useAudioPlayer`, so that the component only describes the screen. [Don't make one](https://react.dev/learn/reusing-logic-with-custom-hooks) for a few lines, or a general one like `useMount`.
- **Import with `@/`, straight from the file.** No `index.ts` files that only pass on exports. Only code that Node runs in the tests uses relative paths.
- **Don't add a folder until several files need it.**

## Protobuf

- **Everything stays in `v1`.** Change messages in place, and convert their content files in the same change.
- **Saved progress can change too during the beta:** see the rules in [saved-progress.md](references/saved-progress.md#rules).
- Types are grouped by topic: `study`, `typing`, `coding`, `choice` and `self_check`, with shared progress messages in `progress`.
- [Buf](https://buf.build/docs) checks the files and generates `src/gen/`.

## Encryption

`make encrypt` encrypts `content/` into `public/content/` with the password in `.env`. The salt and iteration count in [encryption.ts](../../../src/utils/encryption.ts) must match those of `toolbox encrypt recursive`.

- **Never read, print or copy `.env` or the password.** `make encrypt` ends by printing `Key: …`, which is a secret too: hide it with `make encrypt 2>&1 | grep -v -i key`.
- **Symlinks are skipped,** which keeps the source books off the site. Never replace the `books` symlinks with real folders.
- Only `/privacy` and `/terms` work without the password. Keep their text, in [legal.tsx](../../../src/pages/legal.tsx), in step with what the app does with data.
