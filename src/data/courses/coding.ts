import type { Level } from "../course.ts";

const levels: Level[] = [
  {
    id: "arrays",
    code: "M1",
    title: "Module 1 · Arrays and pointers",
    topics: [
      {
        id: "starting-test",
        title: "Starting test",
        exercises: [
          {
            title: "Starting test 1 · Signal matches",
            route: "coding/arrays/starting-test/coding-1",
            date: "2026-12-30T23:56:57Z",
          },
          {
            title: "Starting test 2 · Cargo limit",
            route: "coding/arrays/starting-test/coding-2",
            date: "2026-12-31T00:27:03Z",
          },
          {
            title: "Starting test 3 · Gate inspection",
            route: "coding/arrays/starting-test/coding-3",
            date: "2026-12-31T11:36:31Z",
          },
          {
            title: "Starting test 4 · Inspection route",
            route: "coding/arrays/starting-test/coding-4",
            date: "2026-12-31T13:21:35Z",
          },
        ],
      },
      {
        id: "hash-maps",
        title: "Arrays and hash maps",
        exercises: [
          {
            title: "Lesson · Cost and lookups",
            route: "coding/arrays/hash-maps/explanation",
            date: "2026-12-31T13:33:51Z",
          },
          {
            title: "Questions 1 · Lookups and costs",
            route: "coding/arrays/hash-maps/questions-1",
            date: "2026-12-31T11:36:30Z",
          },
          {
            title: "Timed 1 · Echo profiles",
            route: "coding/arrays/hash-maps/timed-1",
            date: "2026-12-31T13:21:34Z",
          },
        ],
      },
    ],
  },
  {
    id: "sequences",
    code: "M2",
    title: "Module 2 · Windows, sums and stacks",
    topics: [],
  },
];

export default levels;
