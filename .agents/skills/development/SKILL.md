---
name: development
description: Change, test, build, commit and deploy the Ductor app itself, including its Protobuf schema, exercise views, saved progress, encryption, scripts, skills and dependencies. Only when the owner asks for it. For exercises and learner progress, use the tutoring skill.
---

# Development

## Rules

1. **Only the owner asks for app changes.** An agent that tutors, or an automation, never starts one.
2. **Start clean, and commit only after approval.** Commit finished work from an earlier task before you start. Then leave your changes uncommitted until the owner approves them. A request for a different task approves them too; a follow-up on the same task doesn't.
3. **Push and deploy only when asked.** The exception is the tutoring skill's `publish.mjs`. Never force push, hard reset, or stash work that isn't yours.
4. **Write as little code as possible.** First look for something in the project, [HeroUI v3](https://heroui.com/docs/react/components) or another library. Don't write code for one exercise type if it could work for all.
5. **Put everything in its place:** see [Where code goes](#where-code-goes).
6. **The schema comes first.** Exercises and saved progress are defined in `proto/`. Everything stays in `v1`: change messages in place, and convert the content files in the same change.
7. **Save only what can't be worked out** from what's already saved.
8. **Keep secrets and content private.** Never read or print `.env` or the content key, and never commit what Git ignores.
9. **Skills hold ground rules, not course content.** What's true for one course belongs in its plan in `content/`. When a command, type or path changes, update its skill in the same change.
10. **Check everything before you say it's done.**

## Commands

`npm install`, then `npm run dev`. After a change, run all of these. They can run at the same time, except that the first line comes first:

```bash
npm run proto:lint && npm run proto:generate   # only after changing a .proto file
npx tsc --noEmit -p .
npx eslint src
npm run build
node --test "src/**/*.test.mjs" ".agents/skills/**/*.test.mjs"
```

Then try the change in the browser, on desktop and phone widths, with an exercise of every type you touched.

**To deploy,** run `make deploy 2>&1 | grep -v -i key`. The filter matters, because the encryption step prints the content key. It encrypts `content/`, builds the app and pushes it to https://buildlanguage.github.io. Open tabs keep the old version until they're reloaded.

## Where code goes

A file imports only from its own row or the ones below it. ESLint checks this.

| Folder in `src/` | What's in it |
|---|---|
| `pages/` | One file for each page |
| `exercises/` | One view for each type, and `Assignment`, which picks the view |
| `components/` | Every other component, grouped by subject |
| `hooks/`, `providers/` | Every hook, one file each. Every context with its `use…` hook, like [NextLinkProvider.tsx](../../../src/providers/NextLinkProvider.tsx) |
| `utils/`, `python/`, `content/`, `data/` | Every other function, by subject. The programs of coding exercises. Where exercises are stored on the device. The courses, one file each, changed only by the skills' scripts |

`src/gen/` is generated from `proto/`: never edit it.

These rules follow [React Folder Structure Best Practices](https://www.robinwieruch.de/react-folder-structure/) by Robin Wieruch, but stricter about helpers:

- **No helpers in views, components or data files.** A hook goes in `hooks/` and any other function in `utils/`, even if only one component uses it.
- **A component gets its own file** once it's used twice, has state or effects of its own, or its file passes about 200 lines. Before writing one, look for one that does almost the same and give it a prop.
- **Complex state and effects go in a hook** named for what it does, like `useAudioPlayer`. [Don't make one](https://react.dev/learn/reusing-logic-with-custom-hooks) for a few lines.
- **Import with `@/`, straight from the file,** without `index.ts` files. Only code that the tests run in Node uses relative paths with `.ts`.
- **Tests sit beside the code they test.** Checks of the content are in `src/data/`, because `publish.mjs` runs them.
- **Don't add a folder** until several files need it.

## Easy to miss

- **Text in the language being learned** has the `font-word` class.
- **Paths to files in `public/`** start with `import.meta.env.BASE_URL`.
- **`make encrypt` skips symlinks,** which keeps the source books off the site. Never replace a `books` symlink with a real folder.
- **The salt and iteration count** in [encryption.ts](../../../src/utils/encryption.ts) must match those of `toolbox encrypt recursive`.
- **The privacy policy and terms** in [legal.tsx](../../../src/pages/legal.tsx) must match what the app does with data. They're the only pages that work without the password.

## Read more

| Page | When |
|---|---|
| [exercise-types.md](references/exercise-types.md) | You add or change an exercise type or its view |
| [saved-progress.md](references/saved-progress.md) | You touch what the app saves about a learner |
| [practice-rounds.md](references/practice-rounds.md) | You change how practice repeats items |
