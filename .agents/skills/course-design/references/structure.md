# The structure of a course

What all courses share. A course's own `COURSE.md` adds to it. Where the two differ, `COURSE.md` wins.

## Course → level → topic → exercise

- A **level** has a goal: what the learner can do at the end.
- A **topic** has a permanent name, its **new items** (the words, terms or ideas to learn) and one **target** (the rule or skill to master).
- A topic tests only what it or earlier topics taught.
- Take levels and topics in order. A topic exists if the course's file in `src/data/courses/` has it.

## Steps of a topic

| Step | Purpose | Exercise type |
|---|---|---|
| 1. **Overview**, one | See what's coming | Concept cards with every new item |
| 2. **Recall**, one or more | Learn the new items and close gaps | Typing |
| 3. **Explanation**, one or more | Understand the target | Explanation |

- **What comes after these steps** is up to the course: its `COURSE.md` says how the learner applies the target until they've mastered it.
- **Start a topic** by creating these steps together, and assign only the first.
- **Misses in the overview aren't mistakes.** Judge them as `new`, and never repeat it because of its score. Gaps that show up in the first Recall exercise get another one.
- **Overview cards** have the item in the learner's language as the prompt, the answer exactly as Recall expects it, and a short example.

## When to move on

| Result | Evidence | Next |
|---|---|---|
| **Reinforce** | Under 85% right on the first try, an unresolved item, repeated passes, or a recurring mistake | A short, targeted exercise |
| **Progressing** | Mistakes are fixed on the retry, but the first try isn't steady | The next step, or one focused exercise |
| **Mastered** | 95% or more on the first try in an exercise where the learner writes the answers, with no passes or recurring mistake; or two results of 90% or more, at least one of them in such an exercise | The next topic, right away |

Only exercises that apply the target count here, not the overview or the first recall. The pattern across logs matters more than one score, and a spelling slip counts for less than a recurring mistake.

**Start a new level** when every topic is mastered, recurring mistakes are resolved, and the learner can do what the level's goal says.

## The course's files

They live with the exercises in `content/`, and are never published.

**`content/<course>/COURSE.md`** has only what this structure doesn't say:

- the audience and the language of the explanations
- the route names, titles and sizes of each step's exercises
- how the learner applies the target after the shared steps, and with which exercise types
- writing rules for the subject
- sources and how to cite them
- the levels, with a link to each `CONTENT.md`
- any differences from this structure

**`content/<course>/<level>/CONTENT.md`** has the level's goal and a table of its topics in order: name, new items and target. **Read only the file of the learner's level,** and open the next one when they reach the last topic.
