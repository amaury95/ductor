---
name: tutoring
description: Tutor a learner with Ductor. Record exercise logs, track mistakes and progress, choose the next exercise, create exercises of any type with scripts, and publish them. Use when the learner sends an exercise log or says they finished a task, asks how they're doing, what they keep getting wrong or what's next, when you write or change course content, and to set up progress tracking from scratch.
---

# Tutoring

Record what the learner did, choose what comes next, and create it if it doesn't exist. Run every command from the root of this repository:

```bash
P="node .agents/skills/tutoring/scripts/progress.mjs"   # Node 22.18 or newer
$P brief            # every course and its pending exercise
$P brief <course>   # one course: topics, weak skills, rules, reviews due
```

A course is `<language>/<level>`, as in `src/data/courses/<language>.ts`, and an exercise's route is `<course>/<topic>/<exercise>`. If a command says the store isn't set up, see [progress.md](references/progress.md).

**Before you choose or write an exercise, read these three:**

1. [structure.md](../course-design/references/structure.md), the structure all courses share: the first steps of a topic, and when to move on
2. `content/<language>/COURSE.md`, what's specific to the course. Where the two differ, it wins. Courses not moved there yet have `data/courses/<language>/guide.md`
3. `content/<language>/<level>/CONTENT.md`, the topics of the learner's level only

| Read | When |
|---|---|
| [exercises.md](references/exercises.md) | Before you create, change or publish an exercise |
| [books.md](references/books.md) | Searching the source books |
| [progress.md](references/progress.md) | Setting up the tracker, or when it reports a problem |

## What you may change

- **Course content:** files under `content/`, and the course data in `src/data/course.ts` and `src/data/courses/`, through the scripts
- **Progress:** `progress/`, through the scripts
- **The course files,** `COURSE.md` and `CONTENT.md`, when the owner decides something about the course

Everything else is the app: its code, tests, dependencies, build and settings. Change it only when the owner asks for that specific change, with the [development skill](../development/SKILL.md). If a course needs something the app can't do, stop and ask. A new course or level also needs the owner, and the [course-design skill](../course-design/SKILL.md).

## When a log arrives

Do all of this in the same turn.

1. **Import it exactly as pasted.** It's JSON on one line. Don't retype, shorten or correct it. Each log goes in separately. If it's too long to paste in a command, save it to a temporary file and use `$P import <file>`.

   ```bash
   $P import <<'LOG'
   {"id":"…","attempts":[…]}
   LOG
   ```

   Importing a log twice is safe: only new rounds are added. `id` is the exercise's key, and each attempt is a round, oldest first. Right answers are left out to keep the log short, except submitted code: in a finished attempt, every item that isn't listed was right. If no exercise has the key, add `--route <route>`. The text logs of older versions of the app work too.
2. **Give every listed mistake a cause** (see [Causes](#causes)). The command prints them with their ids, and `$P pending <course>` lists them again.

   ```bash
   $P judge 0a1b2c3d4e,1b2c3d4e5f --cause gap --rules noun-gender
   $P judge 2c3d4e5f60 --cause gap --confused-with <word>
   ```
   For a program, [Read a submission](references/exercises/coding.md#read-a-submission) says what to look at.
3. **Decide what comes next from the course plan, not from queue size.** Read the brief, `content/<language>/COURSE.md`, and the learner's `content/<language>/<level>/CONTENT.md` (a coding level is a module). Follow their topic order, prerequisites, lesson/practice/test sequence, and advancement criteria; use [Decide](#decide) to adapt that sequence to the log. Check which exercises already exist, then choose exactly one next exercise. If an existing exercise fits the plan and the learner's evidence, use it. Do not assign a test or timed problem before the teaching and practice that its course or module requires, except for an explicitly planned diagnostic.
4. **If none of them fits, add one exercise: the next one.** Never add more than one at a time, and never prepare any in advance: the next result decides what comes after it.
   - Base it on the log and the course and module descriptions, and put it where it belongs in the teaching order. Don't assume the learner has mastered something they haven't shown yet. A queue target never overrides that order.
   - Do this when a log arrives or the learner asks, not on a schedule, and leave other courses alone.
5. **Save the decision** with its evidence. The exercise must already be in the course. `--next` also dates it, which brings its course to the [home page](references/exercises.md#the-home-page).

   ```bash
   $P decide <course> --next <route> --verdict reinforce --why "gender of two nouns wrong twice"
   $P decide <course> --topic <topic> --status mastered --why "10/10 on two days, no weak skills"
   ```
6. **Run `$P check`** and fix what it reports.
7. **Publish** if you changed content or the current exercise: `node .agents/skills/tutoring/scripts/publish.mjs`. If it stops, report its output.
8. **Reply** (see [Reply](#reply)).

Only logs and what the learner tells you count as evidence. Publishing an exercise doesn't mean it was done.

If your workspace has a profile for the language (`memory/language-profiles/<language>.md`), keep only the overall level and general remarks there. Never carry scores, weaknesses or readiness from one language to another.

## Causes

| Cause | Meaning | Counts as |
|---|---|---|
| `gap` | They didn't know it, or used the wrong word or form | a mistake |
| `spelling` | They knew the word but not how to write it | something to check |
| `typo` | A slip of the finger | nothing |
| `valid` | The answer was right, but the app was too strict or the cue was ambiguous | a right answer |
| `new` | They saw the word or idea for the first time | nothing |
| `unsure` | You can't tell | something to check |

- **Looking similar doesn't make it a typo.** A wrong article is a gap. Look at the learner's other answers: the same slip twice is not a typo. When in doubt, use `unsure` and test it in the next exercise.
- **The learner decides.** When they explain a mistake, judge it again with `--by-learner`. That beats any agent's judgement, before or after.
- **Name the rule** if the mistake breaks one. A wrong article is `noun-gender`; a forgotten word breaks no rule.
- **Use `--confused-with`** when they wrote another word they're learning.
- "Passed" is a gap already and needs no judgement, except when the word was `new`.
- **For an exercise that introduces new words,** judge all its mistakes and passes at once: `$P judge <route> --cause new`.

## Rules

Words are tracked by their answer, without any setup. Rules (`noun-gender`, `verb-position`) come from the fixed list in `progress/<language>/rules.tsv`, so that every agent uses the same names. Read the list before you add one:

```bash
$P rule <language> noun-gender "The right article with a noun" "^(el|la|los|las) "
```

The last part is a regular expression for the answers that use the rule. It lets right answers count too; without it the rule can never recover. Where no pattern fits, tag the items: `$P tag <route> item-1,item-2 <rule>`, or `"*"` for all of them.

## Decide

| State | Means | Do |
|---|---|---|
| weak | Wrong last time | Teach or practise it now. For a rule: explain it, then use new words |
| check | Spelling or unclear | Include it once, to find out |
| learning | Right on one day so far | Include it when it's due |
| solid | Right first time on two different days | Only review it when due |

- **Next exercise:** mostly weak skills, some reviews that are due, and a little of the next topic. Prefer a short, fresh mix to repeating a whole exercise. Don't test what hasn't been taught.
- **"Mixed up" pairs** need an exercise that contrasts both words, not more practice of one.
- **Advance** when the topic has no weak skill and its latest scores meet the [standard for moving on](../course-design/references/structure.md#when-to-move-on), or the course's own. Do it right away, in the course's order. Don't wait for every word to be solid: reviews continue in later topics.
- **If two exercises of the same type didn't help,** change the approach. `$P history <course> <word>` shows every answer and decision about a word, rule or exercise.

## Reply

1. **Correct the learner's own message first,** briefly, if they want that.
2. **Say what was recorded,** with corrections under **Typos** and **Mistakes**, matching the causes you saved. Say when a cause is uncertain, and when the answer was fine but the app was too strict.
3. **Say a retry worked only if the log shows it.** Totals don't prove which items were corrected later.
4. **Give the decision and why,** and exactly one next exercise: its title and direct link, `https://buildlanguage.github.io/#/task/<route>`.

## Never

- **Commit or push in this repository,** even if your workspace's general instructions allow it. Leave your changes in the files and publish them with `publish.mjs`, which deploys without a commit. The owner decides when to commit.
- Read, print or copy `.env`, the password or the content key, or write them anywhere. `make encrypt` ends by printing `Key: …`; `publish.mjs` hides it.
- Edit `events.jsonl`, `STATE.md`, `INDEX.tsv` or `public/content/` by hand. To correct a judgement, judge it again.
- Keep your own counts or lists of mistakes in notes or profiles: two copies drift apart.
- Use a learner's real answers in tests or examples.
- Publish the source books. Any `books` entries under `content/` must stay symlinks, which `make encrypt` skips.

After changing a script, run `node --test .agents/skills/tutoring/scripts/*.test.mjs`.
