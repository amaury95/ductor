# The structure of a course

What all courses share. A course's own `COURSE.md` adds to it. Where the two differ, `COURSE.md` wins.

## Course → level → topic → exercise

- A **level** has a goal: what the learner can do at the end.
- A **topic** has a permanent name, its **new items** (the words, terms or ideas to learn) and one **target** (the rule or skill to master).
- A topic tests only what it or earlier topics taught.
- Take levels and topics in order. A topic exists if `src/data/course.ts` has it.

## Steps of a topic

| Step | Purpose | Exercise type |
|---|---|---|
| 1. **Overview**, one | See what's coming | Concept cards with every new item |
| 2. **Recall**, one or more | Learn the new items and close gaps | Typing |
| 3. **Explanation**, one or more | Understand the target | Explanation |
| 4. **Homework**, until mastery | Apply the target | A creative mix of typing, gap choice, gap bank and multiple choice |

- **Start a topic** by creating steps 1 to 3 together, and assign only the first.
- **Misses in the overview aren't mistakes.** Judge them as `new`, and never repeat it because of its score. Gaps that show up in the first Recall exercise get another one.
- **Overview cards** have the item in the learner's language as the prompt, the answer exactly as Recall expects it, and a short example.

## Homework

Be creative: it should feel different each time. Write one at a time, from the learner's mistakes, with some earlier material mixed in.

| Type | Good for |
|---|---|
| **Typing** | Producing a full answer, answering a question, completing a dialogue, fixing a mistake, saying what you'd do in a situation |
| **Gap choice** | An e-mail, a chat or a story in which each gap tests the target |
| **Gap bank** | A list, a diary, a dialogue or an advert to complete with the topic's items |
| **Multiple choice** | The best reaction in a situation, what a message means, which statement is right and why |

- **At least half of a topic's homework is typing.** After a choice exercise, the next one is typing.
- **Never only typing.** From the second homework on, a topic has at least one choice exercise.
- **Vary the setting and the format.** Don't use the same kind of text or task twice in a row. A story that runs through a topic's homework works well.
- **Finish with typing.** Choosing an answer doesn't prove the learner can produce it.
- **Skip homework only after** one typing homework shows mastery, and save the reason with `decide`.

## When to move on

| Result | Evidence | Next |
|---|---|---|
| **Reinforce** | Under 85% right on the first try, an unresolved item, repeated passes, or a recurring mistake | Short, targeted homework |
| **Progressing** | Mistakes are fixed on the retry, but the first try isn't steady | The next step, or one focused homework |
| **Mastered** | 95% or more on the first try in typing homework, with no passes or recurring mistake; or two results of 90% or more, at least one of them typing homework | The next topic, right away |

The overview doesn't count here. The pattern across logs matters more than one score, and a spelling slip counts for less than a recurring mistake.

**Start a new level** when every topic is mastered, recurring mistakes are resolved, and the learner can do what the level's goal says.

## The course's files

They live with the exercises in `content/`, and are never published.

**`content/<course>/COURSE.md`** has only what this structure doesn't say:

- the audience and the language of the explanations
- the route names, titles and sizes of each step's exercises
- writing rules for the subject
- sources and how to cite them
- the levels, with a link to each `CONTENT.md`
- any differences from this structure

**`content/<course>/<level>/CONTENT.md`** has the level's goal and a table of its topics in order: name, new items and target. **Read only the file of the learner's level,** and open the next one when they reach the last topic.
