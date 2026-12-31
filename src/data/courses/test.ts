// One exercise per kind, for trying the views. In German, which every kind supports.
import type { Level } from "../course.ts";

const levels: Level[] = [
  {
    id: "views",
    title: "One exercise per kind",
    topics: [
      {
        id: "exercise-kinds",
        title: "Exercise kinds",
        exercises: [
          {
            title: "Letters",
            route: "test/views/letters",
            date: "2026-12-30T13:42:43Z",
          },
          {
            title: "Explanation",
            route: "test/views/explanation",
            date: "2026-12-30T13:57:22Z",
          },
          {
            title: "Audio",
            route: "test/views/audio",
            date: "2026-12-30T13:42:43Z",
          },
          {
            title: "Book",
            route: "test/views/book",
            date: "2026-12-30T18:18:24Z",
          },
          {
            title: "Typing",
            route: "test/views/typing",
            date: "2026-12-30T19:57:37Z",
          },
          {
            title: "Multiple choice",
            route: "test/views/multiple-choice",
            date: "2026-12-30T16:29:12Z",
          },
          {
            title: "Gap choice · Text",
            route: "test/views/gap-choice",
            date: "2026-12-30T16:22:23Z",
          },
          {
            title: "Gap choice · Sentences",
            route: "test/views/gap-choice-sentences",
            date: "2026-12-30T16:22:23Z",
          },
          {
            title: "Gap bank",
            route: "test/views/gap-bank",
            date: "2026-12-30T16:29:12Z",
          },
          {
            title: "Concept cards",
            route: "test/views/concept-cards",
            date: "2026-12-30T20:09:59Z",
          },
          {
            title: "Coding",
            route: "test/views/coding",
            date: "2026-12-30T21:17:03Z",
          },
        ],
      },
    ],
  },
];

export default levels;
