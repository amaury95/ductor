---
name: tutoring
description: Tutor a learner with Ductor. Record exercise logs, track mistakes and progress, choose or create the next exercise, and publish it. Use when the learner sends an exercise log or says they finished a task, asks how they're doing, what they keep getting wrong or what's next, and when you write or change course content.
---

# Tutoring

Record what the learner did, then give them the one exercise that helps most now.

## Rules

1. **The course plan decides.** `content/<language>/COURSE.md` and the `CONTENT.md` of the learner's level say how to teach: the steps, what comes next, when to move on and how to write. Older courses have `data/courses/<language>/guide.md` instead. Where a course has no rule, follow its existing exercises, and say so in your reply.
2. **Only evidence counts:** logs, and what the learner tells you. An exercise that was published isn't one that was done.
3. **One exercise at a time.** Use one that's already in the course if it fits. If not, write one, and never prepare more: the next result decides what follows.
4. **Change data only with the scripts:** exercises, the course list and progress. Keep no scores or mistakes anywhere else.
5. **Never edit, rename or delete a published exercise.** Learners don't receive changes: [add a new version](references/exercises.md#changing-a-published-exercise).
6. **Your own teaching rules go in the last section of `COURSE.md`,** "The tutor's own rules". Change nothing above it. Add a rule only when the logs or the learner show it's needed: one line, with the date and the reason. It may add to the plan but never contradict it: if the plan doesn't work, tell the owner. Remove a rule that no longer helps.
7. **The rest is the owner's:** the app, new courses and levels, and commits. Publishing needs no commit. Never read or print `.env` or the content key.

## When a log arrives

Do this in one turn, from the root of this repository. A `<course>` is `<language>/<level>`, and a route is `<course>/<topic>/<exercise>`.

```bash
P="node .agents/skills/tutoring/scripts/progress.mjs"
```

1. **Import the log exactly as pasted.** Right answers aren't in it.

   ```bash
   $P import <<'LOG'
   {"id":"…","attempts":[…]}
   LOG
   ```
2. **Give every listed mistake a cause.** For a program, [read the code](references/exercises/coding.md#read-a-submission) first.

   ```bash
   $P judge <id>,<id> --cause gap --rules noun-gender
   ```

   | Cause | Meaning |
   |---|---|
   | `gap` | They didn't know it, or used the wrong word or form |
   | `spelling` | They knew it, but not how to write it |
   | `typo` | A slip of the finger. The same slip twice isn't one |
   | `valid` | Their answer was right: the app was too strict, or the prompt unclear |
   | `new` | They saw it for the first time |
   | `unsure` | You can't tell: test it again |

   If the learner explains a mistake, judge it again with `--by-learner`. [progress.md](references/progress.md) has the other options, and how rules such as `noun-gender` work.
3. **Choose the next exercise.** `$P brief <course>` shows what's weak and due, and the plan says what to do about it. If nothing in the course fits, [create one](references/exercises.md).
4. **Save the decision.** This also puts the exercise on the home page.

   ```bash
   $P decide <course> --next <route> --verdict reinforce --why "gender of two nouns wrong twice"
   $P decide <course> --topic <topic> --status mastered --why "10/10 on two days, no weak skills"
   ```
5. **Check and publish:** `$P check`, then `node .agents/skills/tutoring/scripts/publish.mjs`. If something stops, report its output.
6. **Reply** with the result, each mistake and its correction, why this exercise comes next, and its link: `https://buildlanguage.github.io/#/task/<route>`. Say when you aren't sure of a cause.

When the learner asks how they're doing or what's next, `$P brief` answers it.
