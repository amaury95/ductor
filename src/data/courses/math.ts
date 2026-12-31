// Mathematics. Plan, template and sources: data/courses/math/guide.md
import type { Level } from "../course.ts";

const levels: Level[] = [
  {
    id: "number_theory",
    code: "NT",
    title: "Number Theory",
    topics: [
      {
        id: "m01-divisibility",
        title: "1 · Divisibility and unique factorization",
        exercises: [
          {
            title: "Start here · How this course works",
            route: "math/number_theory/m01-divisibility/start-here",
            date: "2026-12-30T20:10:58Z",
          },
          {
            title: "Lesson 1 · Divisibility, ideals and the gcd",
            route:
              "math/number_theory/m01-divisibility/lesson-1-divisibility-and-gcd",
            date: "2026-12-30T19:38:32Z",
          },
          {
            title: "Lesson 2 · The Euclidean algorithm",
            route:
              "math/number_theory/m01-divisibility/lesson-2-euclidean-algorithm",
            date: "2026-12-30T19:38:32Z",
          },
          {
            title: "Lesson 3 · Unique factorization",
            route:
              "math/number_theory/m01-divisibility/lesson-3-unique-factorization",
            date: "2026-12-30T19:38:32Z",
          },
          {
            title: "Recall · Statements and key ideas",
            route: "math/number_theory/m01-divisibility/recall",
            date: "2026-12-30T20:09:59Z",
          },
          {
            title: "Compute · Exact answers",
            route: "math/number_theory/m01-divisibility/compute",
            date: "2026-12-30T19:38:32Z",
          },
          {
            title: "Traps · Which claim holds?",
            route: "math/number_theory/m01-divisibility/traps",
            date: "2026-12-30T19:38:32Z",
          },
        ],
      },
    ],
  },
];

export default levels;
