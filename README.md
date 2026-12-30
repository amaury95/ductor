<h1><img src="public/logo/logo.svg" alt="Ductor" height="72"></h1>

**Ductor is an agentic learning platform.** The name is Latin for "guide" or "leader", from *ducere*, "to lead": an AI agent guides you from one exercise to the next. The logo shows the same idea, a D drawn as a trail that leads back to the guide, the amber dot.

It's made for one learner and the subjects they choose. You practise in the app, and your agent is the tutor: it reads your results, works out what you're struggling with and writes your next exercise.

It costs nothing to host. The app is a static website on GitHub Pages, without a server, database or accounts, and the exercises are encrypted so that only people with the password can open them.

**Live at https://buildlanguage.github.io** (you need the course password).

## How it works

```mermaid
flowchart LR
  A[Practise in the app] --> B[Copy the log]
  B --> C[Paste it to your agent]
  C --> D[Agent saves your results<br>and finds weak spots]
  D --> E[Agent writes the next exercise]
  E --> F[Agent encrypts and deploys it]
  F --> A
```

- **You** practise and copy the log at the end of each exercise.
- **The agent** decides what comes next, creates it and publishes it. It follows the skills in this repository, so any coding agent that can read files and run commands can do the job.
- **The app** shows your current exercise, checks your answers and keeps your progress on your device.

## Use the app

1. **Open it and enter the password.** You do this once on each device.
2. **Start with the exercise on the home page.** It's the one your agent chose for you. Everything else is in the sidebar, by course, level and topic.
3. **Finish the exercise.** Typing exercises and cards bring back what you missed until you get it right.
4. **Press Copy log** in the summary at the end and paste the text to your agent. Send it unchanged: the agent needs the exact answers.
5. **Reload the app** when the agent sends you the link to your next exercise.

**Coding exercises need a computer.** You write Python in the app, run it on your own input or the tests, and press **Submit** to save the result for your agent. A phone shows only the problem.

**Install it on your phone** to open it like any other app:

- **iPhone or iPad:** in Safari, tap Share, then Add to Home Screen. Do this before you start practising: the installed app keeps its own progress and asks for the password again.
- **Android:** in Chrome, open the menu and tap Add to home screen or Install app.

You can download an exercise with the button beside it in the sidebar. It then works without a connection while the app is open.

### What a topic looks like

| Step | What you do | Why |
|---|---|---|
| **Overview** | Flip through cards with everything new | See what's coming. You aren't expected to know it |
| **Recall** | Type the new items from memory | Find and close the gaps |
| **Explanation** | Read a short lesson | Understand the rule or skill behind the topic |
| **Homework** | A mix of typing, filling gaps and multiple choice | Use it, until you've mastered it |

A course can have its own steps, but most follow this order.

## Make the most of it

- **Send every log, also the bad ones.** Your mistakes decide what you practise next. Without a log, the agent doesn't know you did the exercise.
- **Answer from memory.** Looking things up makes the results look better than they are, and you'll be moved on too early.
- **Practise a little every day.** The same skill has to be right on different days before it counts as learned.
- **Use Pass when you don't know.** It shows you the answer and tells the agent more than a guess does.
- **Explain your mistakes.** Say "that was a typo" or "I mixed up these two words". Your word beats the agent's guess.
- **Say what you want.** Ask for more of what you like, a harder exercise, or a story about your own work or hobbies.
- **Use one main device.** Progress in the app isn't shared between devices. What your agent has saved from your logs is safe either way.

Things you can ask your agent:

> Here's my log: …
>
> What do I keep getting wrong?
>
> That exercise was too easy. Can I move on?
>
> Create a new course about … for me.
>
> Add an exercise that prepares me for my meeting on Friday.

## Set up your own

You need [Node](https://nodejs.org) 22.18 or newer, [Go](https://go.dev), a GitHub account and a coding agent.

1. **Copy this repository and install it.**

   ```bash
   npm install
   cp .env.example .env   # put your password here
   ```

   Choose a long password, because the encrypted files are public and anyone can try to guess it. Never commit `.env`.
2. **Point it to your own site.** Create a GitHub repository for the website, and put its address in the `deploy` script in [package.json](package.json). If the site won't be at the root of its domain, set `VITE_BASE=/<repository>/` when you build.
3. **Replace what's personal.** Ask your agent to remove the existing courses, which you can't open without their password, and to put your details in the privacy policy and terms in [legal.tsx](src/pages/legal.tsx).
4. **Ask your agent for a course.** It proposes an outline first, and creates the course once you approve it. For now, one course must have the id `de`: the app uses its first exercise to check the password.
5. **Ask your agent to deploy.** After the first time, choose the `gh-pages` branch in the website repository under Settings → Pages.

To see the app on your computer, run `npm run dev`.

**Back up `content/`, `data/` and `progress/`.** They hold your exercises, sources and learning history, and Git ignores them on purpose.

## Privacy

| What | Where it is | Who can read it |
|---|---|---|
| Exercises | On the website, encrypted | Anyone with the password |
| Names of courses, topics and exercises | In the app's code, **not encrypted** | Anyone |
| Your answers and progress | In your browser, and with your agent once you send a log | You, your agent and its provider |
| Source books and course plans | On your computer only | You and your agent |

Exercises you've opened are stored decrypted in your browser, so don't enter the password on a shared computer.

## Support the project

Ductor is free. If it helps you, you can donate Bitcoin to this address:

```text
bc1qt7xkfamqquaptsntj64e295y3cnxmhe0u92780
```

## For developers

The app is built with Vite, React 19, HeroUI v3 and Tailwind 4, on [@amauryuh/ui](https://www.npmjs.com/package/@amauryuh/ui) for the layout and [@amauryuh/data](https://www.npmjs.com/package/@amauryuh/data) for storage and decryption. Exercises are defined in Protobuf, in [proto/](proto/).

The detailed guides are the agents' skills, and they're readable for people too:

- **[Tutoring](.agents/skills/tutoring/SKILL.md):** logs, progress and creating exercises
- **[Course design](.agents/skills/course-design/SKILL.md):** new courses and their structure
- **[Development](.agents/skills/development/SKILL.md):** the app itself, commands and deployment
