# Coding

The learner solves a problem with a Python program, in an editor in the browser. The program reads standard input and prints to standard output, as on Codeforces. For algorithms, data structures and competitive programming.

```bash
node .agents/skills/tutoring/scripts/add-coding.mjs es/beginner/food/coding-1 --title "Pair of prices" <<'JSON'
{
  "problem": "# Pair of prices\n\nA menu has `n` dishes. Can you spend exactly `k` coins on **two different** dishes?\n\n## Input\n\nThe first line has `n` and `k` (2 ≤ n ≤ 100 000, 1 ≤ k ≤ 10⁹). The second line has the `n` prices.\n\n## Output\n\nPrint `YES` or `NO`.\n\n## Example\n\n```\n4 9\n2 7 11 15\n```\n\n```\nYES\n```",
  "starter": "n, k = map(int, input().split())\nprices = list(map(int, input().split()))\n",
  "solution": "n, k = map(int, input().split())\nseen = set()\nfound = False\nfor p in map(int, input().split()):\n    found = found or k - p in seen\n    seen.add(p)\nprint('YES' if found else 'NO')\n",
  "tests": [
    { "id": "example", "input": "4 9\n2 7 11 15\n", "output": "YES" },
    { "id": "same-dish-twice", "input": "2 8\n4 5\n" },
    { "id": "equal-prices", "input": "2 8\n4 4\n" }
  ]
}
JSON
```

| Field | Meaning |
|---|---|
| `problem` | Markdown: the task, the input with its limits, the output and an example. [Formulas](explanation.md) work too, with every backslash doubled in JSON |
| `starter` | Optional. The code the editor starts with, such as reading the input |
| `solution` | Your own correct solution. The script runs it on every test and **doesn't store it**. Needs `python3` |
| `timeLimitMs` | Optional time limit for each test, 5000 if left out |
| `tests` | Run in this order, from simple to large |
| `id` | What the test is about, such as `negative` or `large`. The log shows it, so it tells you what went wrong. Permanent |
| `input` | All of standard input. The first test's input is also what **Run** starts with, so make it the example |
| `output` | Optional: the solution's output is used. Write it yourself for the example, so the solution is checked too |

- **The learner sees every test that fails,** with its input and the expected output. Nothing is hidden, so read the code to see whether it only prints the expected answers.
- **Only one output can be right.** It's compared word by word, and spaces and line breaks don't matter. If several answers are possible, say which one to print, such as the smallest.
- **Cover each way to go wrong** with a test of its own: the smallest input, equal values, negative numbers, no answer.
- **Add a large test if speed matters,** made with a script. It must be large enough that the slow approach takes longer than the limit: check with a slow solution. Python in the browser is about two to three times slower than usual. Keep the file below about 1 MB, since it's downloaded and saved.
- **Python's standard library works,** without threads, processes and the network. There are no other packages.

Coding needs a computer: a phone shows only the problem. The learner can't paste code into the editor, and it suggests nothing.

## Read a submission

**Submit** runs every test and saves the result. The log has the whole code of each submission, and for every test the verdict, the time and the memory. Accepted ones are listed too, because working code can still be slow or hard to read. `history` shows them again later.

- **Read the code, not only the verdicts.** Name the idea that is missing, such as an edge case or the wrong data structure, and use it as the rule when you judge the mistake.
- **"time limit" on the large test only** usually means a right idea that is too slow. A small test that ends this way usually has an endless loop.
- **Compare tests with each other, not with other people's times.** They come from the learner's own computer. If the input grows 10 times and the time grows 100 times, the program is quadratic.
- **Memory is the most the program held at once,** without Python itself. It's measured in a second run, so it doesn't change the time.
- **Submissions after the first one are normal.** Look at what changed between them. A slip that was fixed at once is a `typo`; a new idea was needed for a `gap`.
