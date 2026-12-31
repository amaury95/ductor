import type { Level } from "../course.ts";

const levels: Level[] = [
  {
    id: "foundations",
    code: "1",
    title: "Foundations",
    topics: [
      {
        id: "cost",
        title: "Cost and correctness",
        exercises: [
          {
            title: "Idea · Count the work, not the seconds",
            route: "coding/foundations/cost/idea-1",
            date: "2026-12-31T18:57:01Z",
          },
          {
            title: "Proof · 1 + 2 + … + n is n(n + 1)/2",
            route: "coding/foundations/cost/proof-1",
            date: "2026-12-31T18:57:02Z",
          },
          {
            title: "Check · Induction and counting steps",
            route: "coding/foundations/cost/check-1",
            date: "2026-12-31T18:57:03Z",
          },
          {
            title: "Proof · Insertion sort is right",
            route: "coding/foundations/cost/proof-2",
            date: "2026-12-31T18:57:04Z",
          },
          {
            title: "Check · Put a proof in order",
            route: "coding/foundations/cost/check-2",
            date: "2026-12-31T18:57:05Z",
          },
          {
            title: "Proof · append is constant on average",
            route: "coding/foundations/cost/proof-3",
            date: "2026-12-31T18:57:05Z",
          },
          {
            title: "Check · Amortised cost",
            route: "coding/foundations/cost/check-3",
            date: "2026-12-31T18:57:06Z",
          },
          {
            title: "Build · A list that grows",
            route: "coding/foundations/cost/build-1",
            date: "2026-12-31T18:57:07Z",
          },
          {
            title: "Problem 1 · The lamp corridor",
            route: "coding/foundations/cost/problem-1",
            date: "2026-12-31T18:57:09Z",
          },
          {
            title: "Problem 2 · The coin tube",
            route: "coding/foundations/cost/problem-2",
            date: "2026-12-31T18:57:10Z",
          },
        ],
      },
      {
        id: "mix-1",
        title: "Mix 1",
        exercises: [
          {
            title: "Challenge 1 · Welcome drinks",
            route: "coding/foundations/mix-1/challenge-1",
            date: "2026-12-31T18:57:11Z",
          },
        ],
      },
      {
        id: "hashing",
        title: "Hashing",
        exercises: [
          {
            title: "Idea · Look it up instead of searching",
            route: "coding/foundations/hashing/idea-1",
            date: "2026-12-31T18:57:12Z",
          },
          {
            title: "Proof · One pass sees every pair",
            route: "coding/foundations/hashing/proof-1",
            date: "2026-12-31T18:57:13Z",
          },
          {
            title: "Check · Pairs and keys",
            route: "coding/foundations/hashing/check-1",
            date: "2026-12-31T18:57:13Z",
          },
          {
            title: "Proof · How many collisions to expect",
            route: "coding/foundations/hashing/proof-2",
            date: "2026-12-31T18:57:14Z",
          },
          {
            title: "Check · Load and collisions",
            route: "coding/foundations/hashing/check-2",
            date: "2026-12-31T18:57:15Z",
          },
          {
            title: "Build · A hash table",
            route: "coding/foundations/hashing/build-1",
            date: "2026-12-31T18:57:16Z",
          },
          {
            title: "Problem 1 · Turning tiles",
            route: "coding/foundations/hashing/problem-1",
            date: "2026-12-31T18:57:18Z",
          },
          {
            title: "Problem 2 · Walking together",
            route: "coding/foundations/hashing/problem-2",
            date: "2026-12-31T18:57:19Z",
          },
        ],
      },
      {
        id: "mix-2",
        title: "Mix 2",
        exercises: [
          {
            title: "Challenge 1 · The turnstile counter",
            route: "coding/foundations/mix-2/challenge-1",
            date: "2026-12-31T18:57:20Z",
          },
          {
            title: "Challenge 2 · Twin tickets",
            route: "coding/foundations/mix-2/challenge-2",
            date: "2026-12-31T18:57:21Z",
          },
        ],
      },
      {
        id: "sorting",
        title: "Sorting",
        exercises: [
          {
            title: "Idea · Put related things next to each other",
            route: "coding/foundations/sorting/idea-1",
            date: "2026-12-31T18:57:22Z",
          },
          {
            title: "Proof · Merge sort is right, and costs n log n",
            route: "coding/foundations/sorting/proof-1",
            date: "2026-12-31T18:57:23Z",
          },
          {
            title: "Check · Merge sort",
            route: "coding/foundations/sorting/check-1",
            date: "2026-12-31T18:57:24Z",
          },
          {
            title: "Proof · No comparison sort can beat n log n",
            route: "coding/foundations/sorting/proof-2",
            date: "2026-12-31T18:57:24Z",
          },
          {
            title: "Check · The lower bound",
            route: "coding/foundations/sorting/check-2",
            date: "2026-12-31T18:57:25Z",
          },
          {
            title:
              "Proof · Sorted by start, overlapping intervals are neighbours",
            route: "coding/foundations/sorting/proof-3",
            date: "2026-12-31T18:57:26Z",
          },
          {
            title: "Check · Intervals",
            route: "coding/foundations/sorting/check-3",
            date: "2026-12-31T18:57:27Z",
          },
          {
            title: "Build · Merge sort that counts",
            route: "coding/foundations/sorting/build-1",
            date: "2026-12-31T18:57:28Z",
          },
          {
            title: "Problem 1 · Places at the regatta",
            route: "coding/foundations/sorting/problem-1",
            date: "2026-12-31T18:57:29Z",
          },
          {
            title: "Problem 2 · The unguarded museum",
            route: "coding/foundations/sorting/problem-2",
            date: "2026-12-31T18:57:30Z",
          },
        ],
      },
      {
        id: "mix-3",
        title: "Mix 3",
        exercises: [
          {
            title: "Challenge 1 · The full ferry terminal",
            route: "coding/foundations/mix-3/challenge-1",
            date: "2026-12-31T18:57:32Z",
          },
          {
            title: "Challenge 2 · The forgetful postman",
            route: "coding/foundations/mix-3/challenge-2",
            date: "2026-12-31T18:57:33Z",
          },
        ],
      },
      {
        id: "two-pointers",
        title: "Two pointers",
        exercises: [
          {
            title: "Idea · Let the order tell you what to skip",
            route: "coding/foundations/two-pointers/idea-1",
            date: "2026-12-31T18:57:34Z",
          },
          {
            title: "Proof · A moved pointer drops no answer",
            route: "coding/foundations/two-pointers/proof-1",
            date: "2026-12-31T18:57:35Z",
          },
          {
            title: "Check · Which pairs are gone?",
            route: "coding/foundations/two-pointers/check-1",
            date: "2026-12-31T18:57:36Z",
          },
          {
            title: "Proof · The shorter side may move",
            route: "coding/foundations/two-pointers/proof-2",
            date: "2026-12-31T18:57:37Z",
          },
          {
            title: "Check · Is this move safe?",
            route: "coding/foundations/two-pointers/check-2",
            date: "2026-12-31T18:57:37Z",
          },
          {
            title: "Problem 1 · Tea and cake",
            route: "coding/foundations/two-pointers/problem-1",
            date: "2026-12-31T18:57:39Z",
          },
          {
            title: "Problem 2 · Three weights",
            route: "coding/foundations/two-pointers/problem-2",
            date: "2026-12-31T18:57:40Z",
          },
        ],
      },
      {
        id: "mix-4",
        title: "Mix 4",
        exercises: [
          {
            title: "Challenge 1 · The mirrored wall",
            route: "coding/foundations/mix-4/challenge-1",
            date: "2026-12-31T18:57:42Z",
          },
          {
            title: "Challenge 2 · Overtaking in the tunnel",
            route: "coding/foundations/mix-4/challenge-2",
            date: "2026-12-31T18:57:43Z",
          },
        ],
      },
      {
        id: "sliding-window",
        title: "Sliding window",
        exercises: [
          {
            title: "Idea · Move the window, keep the work",
            route: "coding/foundations/sliding-window/idea-1",
            date: "2026-12-31T18:57:44Z",
          },
          {
            title: "Proof · The window never skips the longest",
            route: "coding/foundations/sliding-window/proof-1",
            date: "2026-12-31T18:57:44Z",
          },
          {
            title: "Check · May this window slide?",
            route: "coding/foundations/sliding-window/check-1",
            date: "2026-12-31T18:57:45Z",
          },
          {
            title: "Proof · Count every window at its right end",
            route: "coding/foundations/sliding-window/proof-2",
            date: "2026-12-31T18:57:46Z",
          },
          {
            title: "Check · Counting windows",
            route: "coding/foundations/sliding-window/check-2",
            date: "2026-12-31T18:57:47Z",
          },
          {
            title: "Problem 1 · The bead string",
            route: "coding/foundations/sliding-window/problem-1",
            date: "2026-12-31T18:57:48Z",
          },
          {
            title: "Problem 2 · The guest book",
            route: "coding/foundations/sliding-window/problem-2",
            date: "2026-12-31T18:57:50Z",
          },
        ],
      },
      {
        id: "mix-5",
        title: "Mix 5",
        exercises: [
          {
            title: "Challenge 1 · The dark avenue",
            route: "coding/foundations/mix-5/challenge-1",
            date: "2026-12-31T18:57:51Z",
          },
          {
            title: "Challenge 2 · Square tablecloths",
            route: "coding/foundations/mix-5/challenge-2",
            date: "2026-12-31T18:57:53Z",
          },
        ],
      },
      {
        id: "prefix-sums",
        title: "Prefix sums",
        exercises: [
          {
            title: "Idea · Any range from two totals",
            route: "coding/foundations/prefix-sums/idea-1",
            date: "2026-12-31T18:57:53Z",
          },
          {
            title: "Proof · Ranges with sum k are pairs of prefixes",
            route: "coding/foundations/prefix-sums/proof-1",
            date: "2026-12-31T18:57:54Z",
          },
          {
            title: "Check · Borders and keys",
            route: "coding/foundations/prefix-sums/check-1",
            date: "2026-12-31T18:57:55Z",
          },
          {
            title: "Idea · Write down only the changes",
            route: "coding/foundations/prefix-sums/idea-2",
            date: "2026-12-31T18:57:56Z",
          },
          {
            title: "Proof · A rectangle from four corners",
            route: "coding/foundations/prefix-sums/proof-2",
            date: "2026-12-31T18:57:57Z",
          },
          {
            title: "Check · Corners and changes",
            route: "coding/foundations/prefix-sums/check-2",
            date: "2026-12-31T18:57:58Z",
          },
          {
            title: "Problem 1 · Exactly average",
            route: "coding/foundations/prefix-sums/problem-1",
            date: "2026-12-31T18:57:59Z",
          },
          {
            title: "Problem 2 · Solar roof",
            route: "coding/foundations/prefix-sums/problem-2",
            date: "2026-12-31T18:58:00Z",
          },
        ],
      },
      {
        id: "mix-6",
        title: "Mix 6",
        exercises: [
          {
            title: "Challenge 1 · The light switches",
            route: "coding/foundations/mix-6/challenge-1",
            date: "2026-12-31T18:58:02Z",
          },
          {
            title: "Challenge 2 · Fence posts",
            route: "coding/foundations/mix-6/challenge-2",
            date: "2026-12-31T18:58:04Z",
          },
        ],
      },
      {
        id: "binary-search",
        title: "Binary search",
        exercises: [
          {
            title: "Idea · Halve what is still possible",
            route: "coding/foundations/binary-search/idea-1",
            date: "2026-12-31T18:58:05Z",
          },
          {
            title: "Proof · The search ends exactly at the border",
            route: "coding/foundations/binary-search/proof-1",
            date: "2026-12-31T18:58:06Z",
          },
          {
            title: "Check · Will it stop, and where?",
            route: "coding/foundations/binary-search/check-1",
            date: "2026-12-31T18:58:06Z",
          },
          {
            title: "Build · Both bounds",
            route: "coding/foundations/binary-search/build-1",
            date: "2026-12-31T18:58:08Z",
          },
          {
            title: "Idea · Guess the answer, then check it",
            route: "coding/foundations/binary-search/idea-2",
            date: "2026-12-31T18:58:09Z",
          },
          {
            title: "Problem 1 · Festival ribbons",
            route: "coding/foundations/binary-search/problem-1",
            date: "2026-12-31T18:58:10Z",
          },
          {
            title: "Problem 2 · The k-th cheapest menu",
            route: "coding/foundations/binary-search/problem-2",
            date: "2026-12-31T18:58:12Z",
          },
        ],
      },
      {
        id: "mix-7",
        title: "Mix 7",
        exercises: [
          {
            title: "Challenge 1 · Across the desert",
            route: "coding/foundations/mix-7/challenge-1",
            date: "2026-12-31T18:58:14Z",
          },
          {
            title: "Challenge 2 · The trade fair",
            route: "coding/foundations/mix-7/challenge-2",
            date: "2026-12-31T18:58:15Z",
          },
        ],
      },
      {
        id: "monotonic-stack",
        title: "Monotonic stacks and queues",
        exercises: [
          {
            title: "Idea · Forget what can never matter again",
            route: "coding/foundations/monotonic-stack/idea-1",
            date: "2026-12-31T18:58:16Z",
          },
          {
            title: "Proof · What is hidden stays hidden",
            route: "coding/foundations/monotonic-stack/proof-1",
            date: "2026-12-31T18:58:17Z",
          },
          {
            title: "Check · Who is still waiting?",
            route: "coding/foundations/monotonic-stack/check-1",
            date: "2026-12-31T18:58:18Z",
          },
          {
            title: "Idea · The maximum of a moving window",
            route: "coding/foundations/monotonic-stack/idea-2",
            date: "2026-12-31T18:58:19Z",
          },
          {
            title: "Build · A queue that knows its maximum",
            route: "coding/foundations/monotonic-stack/build-1",
            date: "2026-12-31T18:58:20Z",
          },
          {
            title: "Idea · The largest rectangle under a skyline",
            route: "coding/foundations/monotonic-stack/idea-3",
            date: "2026-12-31T18:58:21Z",
          },
          {
            title: "Problem 1 · Towers around the bay",
            route: "coding/foundations/monotonic-stack/problem-1",
            date: "2026-12-31T18:58:22Z",
          },
          {
            title: "Problem 2 · Calm water",
            route: "coding/foundations/monotonic-stack/problem-2",
            date: "2026-12-31T18:58:24Z",
          },
        ],
      },
      {
        id: "mix-8",
        title: "Mix 8",
        exercises: [
          {
            title: "Challenge 1 · The giant poster",
            route: "coding/foundations/mix-8/challenge-1",
            date: "2026-12-31T18:58:25Z",
          },
          {
            title: "Challenge 2 · Three clocks",
            route: "coding/foundations/mix-8/challenge-2",
            date: "2026-12-31T18:58:26Z",
          },
        ],
      },
      {
        id: "final",
        title: "Final",
        exercises: [
          {
            title: "Challenge 1 · A place for the marquee",
            route: "coding/foundations/final/challenge-1",
            date: "2026-12-31T18:58:28Z",
          },
          {
            title: "Challenge 2 · The tasting menu",
            route: "coding/foundations/final/challenge-2",
            date: "2026-12-31T18:58:29Z",
          },
          {
            title: "Challenge 3 · Signal towers",
            route: "coding/foundations/final/challenge-3",
            date: "2026-12-31T18:58:30Z",
          },
          {
            title: "Challenge 4 · The bridge must be painted",
            route: "coding/foundations/final/challenge-4",
            date: "2026-12-31T18:58:32Z",
          },
        ],
      },
    ],
  },
  { id: "structures", code: "2", title: "Structures", topics: [] },
  { id: "graphs", code: "3", title: "Graphs", topics: [] },
  {
    id: "optimisation",
    code: "4",
    title: "Search and optimisation",
    topics: [],
  },
  { id: "advanced", code: "5", title: "Advanced", topics: [] },
];

export default levels;
