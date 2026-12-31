// Course structure per language, hardcoded for now. Exercise contents live in
// public/content/{route}.json and are fetched (and kept offline) by route.

export type Exercise = {
  title: string;
  /** Where its content lives: public/content/{route}.json, shown at /task/{route}. */
  route: string;
  /**
   * When it was added, or last chosen as the one to do now. An ISO 8601 date-time with a time
   * zone, e.g. "2026-12-27T23:53:34Z". The home page shows the exercise with the latest date.
   */
  date: string;
};

export type Topic = {
  id: string;
  title: string;
  exercises: Exercise[];
};

export type Level = {
  id: string;
  /** Optional short navigation label when the stable ID is more descriptive. */
  code?: string;
  title: string;
  topics: Topic[];
};

export const languages = [
  { id: "de", name: "Deutsch" },
  { id: "de-extra", name: "Deutsch Extra" },
  { id: "da", name: "Dansk" },
  { id: "el", name: "Ελληνικά" },
  { id: "social", name: "Social skills" },
  { id: "math", name: "Mathematics" },
  { id: "test", name: "Test" },
  { id: "coding", name: "Coding interview" },
];

export const courses: Record<string, Level[]> = {
  de: [
    {
      id: "a1",
      title: "Beginner",
      topics: [
        {
          id: "alphabet",
          title: "The alphabet",
          exercises: [
            {
              title: "Letters",
              route: "de/a1/alphabet/letters",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "nouns-and-articles",
          title: "Nouns and articles",
          exercises: [
            {
              title: "Vocabulary 1 · Everyday basics",
              route: "de/a1/vocabulary/everyday-basics",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · der, die, das",
              route: "de/a1/grammar/articles",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Nouns with articles",
              route: "de/a1/nouns-and-articles/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Article recall",
              route: "de/a1/nouns-and-articles/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · Mixed article practice",
              route: "de/a1/nouns-and-articles/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Masculine articles",
              route: "de/a1/nouns-and-articles/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 4 · Feminine articles",
              route: "de/a1/nouns-and-articles/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 5 · Neuter articles",
              route: "de/a1/nouns-and-articles/homework-5",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 6 · Mixed sentence review",
              route: "de/a1/nouns-and-articles/homework-6",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 7 · Final article mastery",
              route: "de/a1/nouns-and-articles/homework-7",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "introductions-and-personal-details",
          title: "Introductions and personal details",
          exercises: [
            {
              title: "Vocabulary 1 · Greetings and personal details",
              route: "de/a1/introductions-and-personal-details/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Vocabulary 2 · Countries and languages",
              route: "de/a1/introductions-and-personal-details/vocabulary-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Introductions and questions",
              route: "de/a1/introductions-and-personal-details/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Introduce yourself",
              route:
                "de/a1/introductions-and-personal-details/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Introduce yourself",
              route: "de/a1/introductions-and-personal-details/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · Countries and languages",
              route: "de/a1/introductions-and-personal-details/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Informal questions",
              route: "de/a1/introductions-and-personal-details/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 4 · Formal questions",
              route: "de/a1/introductions-and-personal-details/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 5 · Contact details",
              route: "de/a1/introductions-and-personal-details/homework-5",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 6 · Mixed introduction practice",
              route: "de/a1/introductions-and-personal-details/homework-6",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 7 · Final introduction mastery",
              route: "de/a1/introductions-and-personal-details/homework-7",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "present-tense-and-word-order",
          title: "Present tense and word order",
          exercises: [
            {
              title: "Vocabulary 1 · Everyday activities",
              route: "de/a1/present-tense-and-word-order/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Regular verbs and word order",
              route: "de/a1/present-tense-and-word-order/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Talk about regular activities",
              route: "de/a1/present-tense-and-word-order/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Verb endings and word order",
              route: "de/a1/present-tense-and-word-order/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · Pronouns and verb endings",
              route: "de/a1/present-tense-and-word-order/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Statements and questions",
              route: "de/a1/present-tense-and-word-order/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 4 · We and you all",
              route: "de/a1/present-tense-and-word-order/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "noun-plurals-and-negation",
          title: "Noun plurals and negation",
          exercises: [
            {
              title: "Vocabulary 1 · Household objects and quantities",
              route: "de/a1/noun-plurals-and-negation/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Plurals, kein and nicht",
              route: "de/a1/noun-plurals-and-negation/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Count and negate objects",
              route: "de/a1/noun-plurals-and-negation/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Plural and negation review",
              route: "de/a1/noun-plurals-and-negation/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · Plural forms and negation",
              route: "de/a1/noun-plurals-and-negation/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Flaschen, kein and keine",
              route: "de/a1/noun-plurals-and-negation/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 4 · ein → kein, eine → keine",
              route: "de/a1/noun-plurals-and-negation/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 5 · keine Kiste, keine Kisten",
              route: "de/a1/noun-plurals-and-negation/homework-5",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 6 · keine with feminine nouns",
              route: "de/a1/noun-plurals-and-negation/homework-6",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 7 · Final plural and negation check",
              route: "de/a1/noun-plurals-and-negation/homework-7",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "family-and-people",
          title: "Family and people",
          exercises: [
            {
              title: "Vocabulary 1 · Family and people",
              route: "de/a1/family-and-people/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Possessives and descriptions",
              route: "de/a1/family-and-people/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Describe family and people",
              route: "de/a1/family-and-people/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Family descriptions",
              route: "de/a1/family-and-people/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · People and mornings",
              route: "de/a1/family-and-people/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Family and mornings mix",
              route: "de/a1/family-and-people/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 4 · Family and routines transfer",
              route: "de/a1/family-and-people/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 5 · Family snapshots",
              route: "de/a1/family-and-people/homework-5",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 6 · His and her family",
              route: "de/a1/family-and-people/homework-6",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 7 · Final family contrast check",
              route: "de/a1/family-and-people/homework-7",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "daily-routine-and-time",
          title: "Daily routine and time",
          exercises: [
            {
              title: "Vocabulary 1 · Daily routines and time",
              route: "de/a1/daily-routine-and-time/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Separable verbs and time",
              route: "de/a1/daily-routine-and-time/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Describe your routine",
              route: "de/a1/daily-routine-and-time/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Routine and morning phrases",
              route: "de/a1/daily-routine-and-time/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 2 · Morning and family review",
              route: "de/a1/daily-routine-and-time/homework-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 3 · Morning and verb check",
              route: "de/a1/daily-routine-and-time/homework-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "food-and-drink",
          title: "Food and drink",
          exercises: [
            {
              title: "Vocabulary 1 · Food and drink",
              route: "de/a1/food-and-drink/vocabulary-1",
              date: "2026-12-27T23:53:34Z",
            },
            {
              title: "Vocabulary 2 · Food articles and spelling",
              route: "de/a1/food-and-drink/vocabulary-2",
              date: "2026-12-28T00:16:23Z",
            },
            {
              title: "Vocabulary 3 · Food article contrast",
              route: "de/a1/food-and-drink/vocabulary-3",
              date: "2026-12-28T18:15:34Z",
            },
            {
              title: "Explanation · Ordering food and direct objects",
              route: "de/a1/food-and-drink/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · At a café",
              route: "de/a1/food-and-drink/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Orders and preferences",
              route: "de/a1/food-and-drink/homework-1",
              date: "2026-12-28T20:41:05Z",
            },
            {
              title: "Homework 2 · Café and A1 transfer check",
              route: "de/a1/food-and-drink/homework-2",
              date: "2026-12-29T15:07:37Z",
            },
            {
              title: "Homework 3 · Möchte and drink contrast",
              route: "de/a1/food-and-drink/homework-3",
              date: "2026-12-29T15:50:58Z",
            },
            {
              title: "Homework 4 · Soup and drink articles",
              route: "de/a1/food-and-drink/homework-4",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "accusative-pronouns-and-common-verbs",
          title: "Accusative pronouns and common verbs",
          exercises: [
            {
              title: "Vocabulary 1 · People, objects and actions",
              route: "de/a1/accusative-pronouns-and-common-verbs/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Vocabulary 2 · Child and bag contrast",
              route: "de/a1/accusative-pronouns-and-common-verbs/vocabulary-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Direct-object pronouns and verb changes",
              route: "de/a1/accusative-pronouns-and-common-verbs/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Who sees and takes what?",
              route:
                "de/a1/accusative-pronouns-and-common-verbs/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Vocabulary 3 · Everyday things",
              route: "de/a1/accusative-pronouns-and-common-verbs/vocabulary-3",
              date: "2026-12-31T08:59:45Z",
            },
            {
              title: "Vocabulary 4 · Everyday things recall",
              route: "de/a1/accusative-pronouns-and-common-verbs/vocabulary-4",
              date: "2026-12-31T09:49:37Z",
            },
            {
              title: "Homework 1 · What do they take and see?",
              route: "de/a1/accusative-pronouns-and-common-verbs/homework-1",
              date: "2026-12-31T09:08:15Z",
            },
            {
              title: "Homework 2 · Lost-and-found messages",
              route: "de/a1/accusative-pronouns-and-common-verbs/homework-2",
              date: "2026-12-31T09:47:33Z",
            },
          ],
        },
      ],
    },
  ],
  "de-extra": [
    {
      id: "topics",
      code: "Extra",
      title: "Topics",
      topics: [
        {
          id: "50-deutsche-saetze",
          title: "50 everyday phrases",
          exercises: [
            {
              title: "Listen · 50 everyday phrases",
              route: "de-extra/topics/50-deutsche-saetze/audio",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 1 · Comfort and encouragement",
              route:
                "de-extra/topics/50-deutsche-saetze/comfort-and-encouragement",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 2 · Anger and frustration",
              route: "de-extra/topics/50-deutsche-saetze/anger-and-frustration",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 3 · Pushing back",
              route: "de-extra/topics/50-deutsche-saetze/pushing-back",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 4 · Disbelief, irony and jokes",
              route:
                "de-extra/topics/50-deutsche-saetze/disbelief-irony-and-jokes",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 5 · Following the conversation",
              route:
                "de-extra/topics/50-deutsche-saetze/following-the-conversation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 6 · Meeting, keeping in touch and goodbyes",
              route: "de-extra/topics/50-deutsche-saetze/meeting-and-goodbyes",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 7 · Luck, risk and results",
              route: "de-extra/topics/50-deutsche-saetze/luck-risk-and-results",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "20-fragen-antworten",
          title: "20 small-talk questions",
          exercises: [
            {
              title: "Listen · 20 small-talk questions",
              route: "de-extra/topics/20-fragen-antworten/audio",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 1 · How are you?",
              route: "de-extra/topics/20-fragen-antworten/how-are-you",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 2 · Family and the weekend",
              route:
                "de-extra/topics/20-fragen-antworten/family-and-the-weekend",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 3 · Holidays and busy days",
              route:
                "de-extra/topics/20-fragen-antworten/holidays-and-busy-days",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 4 · Work, studies and where you're from",
              route:
                "de-extra/topics/20-fragen-antworten/work-studies-and-origin",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 5 · Languages and home",
              route: "de-extra/topics/20-fragen-antworten/languages-and-home",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 6 · Pets, food and star signs",
              route:
                "de-extra/topics/20-fragen-antworten/pets-food-and-star-signs",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 7 · Series, music and books",
              route:
                "de-extra/topics/20-fragen-antworten/series-music-and-books",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Small talk 8 · City, country and life in Germany",
              route:
                "de-extra/topics/20-fragen-antworten/city-country-and-germany",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "b1-b2-nomen-verb-verbindungen",
          title: "Nomen-Verb-Verbindungen (B1–B2)",
          exercises: [
            {
              title: "Listen · Nomen-Verb-Verbindungen",
              route: "de-extra/topics/b1-b2-nomen-verb-verbindungen/audio",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Explanation · Noun + fixed verb",
              route:
                "de-extra/topics/b1-b2-nomen-verb-verbindungen/explanation",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Vocabulary 1 · Noun + verb pairs",
              route:
                "de-extra/topics/b1-b2-nomen-verb-verbindungen/vocabulary-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentence builder · Verb → Nomen-Verb-Verbindung",
              route:
                "de-extra/topics/b1-b2-nomen-verb-verbindungen/sentence-builder",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Homework 1 · Lückentext: Das Teammeeting",
              route: "de-extra/topics/b1-b2-nomen-verb-verbindungen/homework-1",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
      ],
    },
    {
      id: "200-german-phrases",
      code: "200",
      title: "200 most frequent words",
      topics: [
        {
          id: "book",
          title: "The book",
          exercises: [
            {
              title: "Read · 200 most frequent words",
              route: "de-extra/200-german-phrases/book/read",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-001-010",
          title: "Words 1–10 · ist, sie, du …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-001-010/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-001-010/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-001-010/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-011-020",
          title: "Words 11–20 · hat, die, habe …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-011-020/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-011-020/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-011-020/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-021-030",
          title: "Words 21–30 · keine, dich, mag …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-021-030/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-021-030/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-021-030/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-031-040",
          title: "Words 31–40 · zu, will, deine …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-031-040/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-031-040/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-031-040/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-041-050",
          title: "Words 41–50 · muss, hast, liebe …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-041-050/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-041-050/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-041-050/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-051-060",
          title: "Words 51–60 · im, bitte, werden …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-051-060/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-051-060/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-051-060/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-061-070",
          title: "Words 61–70 · hatte, hier, müssen …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-061-070/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-061-070/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-061-070/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-071-080",
          title: "Words 71–80 · euch, noch, dieses …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-071-080/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-071-080/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-071-080/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-081-090",
          title: "Words 81–90 · kommt, ging, wirklich …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-081-090/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-081-090/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-081-090/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-091-100",
          title: "Words 91–100 · ihm, wollte, brauchen …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-091-100/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-091-100/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-091-100/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-101-110",
          title: "Words 101–110 · viel, kenne, hasse …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-101-110/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-101-110/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-101-110/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-111-120",
          title: "Words 111–120 · auch, spielt, heißt …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-111-120/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-111-120/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-111-120/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-121-130",
          title: "Words 121–130 · spreche, meinen, zum …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-121-130/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-121-130/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-121-130/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-131-140",
          title: "Words 131–140 · schmeckt, von, heute …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-131-140/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-131-140/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-131-140/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-141-150",
          title: "Words 141–150 · wasser, vor, sehe …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-141-150/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-141-150/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-141-150/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-151-160",
          title: "Words 151–160 · französisch, ziemlich, steht …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-151-160/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-151-160/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-151-160/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-161-170",
          title: "Words 161–170 · konnte, kam, was …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-161-170/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-161-170/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-161-170/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-171-180",
          title: "Words 171–180 · doch, arbeitet, gehen …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-171-180/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-171-180/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-171-180/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-181-190",
          title: "Words 181–190 · wirst, mutter, willst …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-181-190/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-181-190/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-181-190/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "words-191-200",
          title: "Words 191–200 · haus, ihren, braucht …",
          exercises: [
            {
              title: "Sentences 1",
              route: "de-extra/200-german-phrases/words-191-200/sentences-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 2",
              route: "de-extra/200-german-phrases/words-191-200/sentences-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Sentences 3",
              route: "de-extra/200-german-phrases/words-191-200/sentences-3",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
      ],
    },
    {
      id: "business-german",
      code: "Biz",
      title: "Business German",
      topics: [
        {
          id: "book",
          title: "The book",
          exercises: [
            {
              title: "Read · Business German",
              route: "de-extra/business-german/book/read",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "01-meetings-and-calls",
          title: "1 · Meetings & calls",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/01-meetings-and-calls/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/01-meetings-and-calls/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/01-meetings-and-calls/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/01-meetings-and-calls/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/01-meetings-and-calls/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "02-business-presentations",
          title: "2 · Business presentations",
          exercises: [
            {
              title: "Phrases 1–10",
              route:
                "de-extra/business-german/02-business-presentations/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route:
                "de-extra/business-german/02-business-presentations/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route:
                "de-extra/business-german/02-business-presentations/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route:
                "de-extra/business-german/02-business-presentations/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route:
                "de-extra/business-german/02-business-presentations/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "03-daily-operations",
          title: "3 · Daily operations",
          exercises: [
            {
              title: "Phrases 1–10",
              route: "de-extra/business-german/03-daily-operations/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route: "de-extra/business-german/03-daily-operations/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route: "de-extra/business-german/03-daily-operations/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route: "de-extra/business-german/03-daily-operations/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route: "de-extra/business-german/03-daily-operations/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "04-giving-feedback",
          title: "4 · Giving feedback",
          exercises: [
            {
              title: "Phrases 1–10",
              route: "de-extra/business-german/04-giving-feedback/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route: "de-extra/business-german/04-giving-feedback/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route: "de-extra/business-german/04-giving-feedback/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route: "de-extra/business-german/04-giving-feedback/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route: "de-extra/business-german/04-giving-feedback/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "05-managing-conflict",
          title: "5 · Managing conflict",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/05-managing-conflict/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/05-managing-conflict/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/05-managing-conflict/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/05-managing-conflict/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/05-managing-conflict/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "06-job-interview",
          title: "6 · Job interview",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/06-job-interview/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/06-job-interview/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/06-job-interview/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/06-job-interview/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/06-job-interview/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "07-human-resources",
          title: "7 · Human resources",
          exercises: [
            {
              title: "Phrases 1–10",
              route: "de-extra/business-german/07-human-resources/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route: "de-extra/business-german/07-human-resources/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route: "de-extra/business-german/07-human-resources/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route: "de-extra/business-german/07-human-resources/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route: "de-extra/business-german/07-human-resources/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "08-leadership",
          title: "8 · Leadership",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/08-leadership/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/08-leadership/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/08-leadership/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/08-leadership/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/08-leadership/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "09-strategy-and-vision",
          title: "9 · Strategy & vision",
          exercises: [
            {
              title: "Phrases 1–11",
              route:
                "de-extra/business-german/09-strategy-and-vision/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route:
                "de-extra/business-german/09-strategy-and-vision/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route:
                "de-extra/business-german/09-strategy-and-vision/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route:
                "de-extra/business-german/09-strategy-and-vision/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route:
                "de-extra/business-german/09-strategy-and-vision/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "10-companies-and-markets",
          title: "10 · Companies & markets",
          exercises: [
            {
              title: "Phrases 1–10",
              route:
                "de-extra/business-german/10-companies-and-markets/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route:
                "de-extra/business-german/10-companies-and-markets/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route:
                "de-extra/business-german/10-companies-and-markets/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route:
                "de-extra/business-german/10-companies-and-markets/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route:
                "de-extra/business-german/10-companies-and-markets/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "11-marketing",
          title: "11 · Marketing",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/11-marketing/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/11-marketing/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/11-marketing/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/11-marketing/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/11-marketing/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "12-sales",
          title: "12 · Sales",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/12-sales/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/12-sales/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/12-sales/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/12-sales/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/12-sales/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "13-negotiations",
          title: "13 · Negotiations",
          exercises: [
            {
              title: "Phrases 1–10",
              route: "de-extra/business-german/13-negotiations/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route: "de-extra/business-german/13-negotiations/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route: "de-extra/business-german/13-negotiations/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route: "de-extra/business-german/13-negotiations/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route: "de-extra/business-german/13-negotiations/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "14-customer-service",
          title: "14 · Customer service",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/14-customer-service/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/14-customer-service/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/14-customer-service/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/14-customer-service/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/14-customer-service/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "15-reporting-and-data-analysis",
          title: "15 · Reporting & data analysis",
          exercises: [
            {
              title: "Phrases 1–10",
              route:
                "de-extra/business-german/15-reporting-and-data-analysis/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route:
                "de-extra/business-german/15-reporting-and-data-analysis/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route:
                "de-extra/business-german/15-reporting-and-data-analysis/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route:
                "de-extra/business-german/15-reporting-and-data-analysis/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route:
                "de-extra/business-german/15-reporting-and-data-analysis/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "16-project-management",
          title: "16 · Project management",
          exercises: [
            {
              title: "Phrases 1–10",
              route: "de-extra/business-german/16-project-management/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 11–20",
              route: "de-extra/business-german/16-project-management/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 21–30",
              route: "de-extra/business-german/16-project-management/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 31–40",
              route: "de-extra/business-german/16-project-management/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 41–50",
              route: "de-extra/business-german/16-project-management/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "17-computers-and-technology",
          title: "17 · Computers & technology",
          exercises: [
            {
              title: "Phrases 1–11",
              route:
                "de-extra/business-german/17-computers-and-technology/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route:
                "de-extra/business-german/17-computers-and-technology/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route:
                "de-extra/business-german/17-computers-and-technology/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route:
                "de-extra/business-german/17-computers-and-technology/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route:
                "de-extra/business-german/17-computers-and-technology/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "18-product-and-manufacturing",
          title: "18 · Product & manufacturing",
          exercises: [
            {
              title: "Phrases 1–11",
              route:
                "de-extra/business-german/18-product-and-manufacturing/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route:
                "de-extra/business-german/18-product-and-manufacturing/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route:
                "de-extra/business-german/18-product-and-manufacturing/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route:
                "de-extra/business-german/18-product-and-manufacturing/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route:
                "de-extra/business-german/18-product-and-manufacturing/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "19-logistics",
          title: "19 · Logistics",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/19-logistics/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/19-logistics/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/19-logistics/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/19-logistics/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/19-logistics/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
        {
          id: "20-finance",
          title: "20 · Finance",
          exercises: [
            {
              title: "Phrases 1–11",
              route: "de-extra/business-german/20-finance/phrases-1",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 12–21",
              route: "de-extra/business-german/20-finance/phrases-2",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 22–31",
              route: "de-extra/business-german/20-finance/phrases-3",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 32–41",
              route: "de-extra/business-german/20-finance/phrases-4",
              date: "2026-12-30T19:36:54Z",
            },
            {
              title: "Phrases 42–51",
              route: "de-extra/business-german/20-finance/phrases-5",
              date: "2026-12-30T19:36:54Z",
            },
          ],
        },
      ],
    },
  ],
  da: [
    {
      id: "danish-i",
      code: "I",
      title: "Audio lessons",
      topics: [
        {
          id: "alphabet",
          title: "The Danish alphabet",
          exercises: [
            {
              title: "Letters",
              route: "da/danish-i/alphabet/letters",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
        {
          id: "unit-01",
          title: "Unit 01",
          exercises: [
            {
              title: "Listen and review",
              route: "da/danish-i/unit-01/audio",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Core words",
              route: "da/danish-i/unit-01/core-words",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Conversation recall",
              route: "da/danish-i/unit-01/conversation-recall",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Question or statement",
              route: "da/danish-i/unit-01/question-or-statement",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
        {
          id: "unit-02",
          title: "Unit 02",
          exercises: [
            {
              title: "Listen and review",
              route: "da/danish-i/unit-02/audio",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Core words",
              route: "da/danish-i/unit-02/core-words",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Conversation recall",
              route: "da/danish-i/unit-02/conversation-recall",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
        {
          id: "unit-03",
          title: "Unit 03",
          exercises: [
            {
              title: "Listen and review",
              route: "da/danish-i/unit-03/audio",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Transcript",
              route: "da/danish-i/unit-03/transcript",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Core words",
              route: "da/danish-i/unit-03/core-words",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Conversation recall",
              route: "da/danish-i/unit-03/conversation-recall",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
        {
          id: "unit-04",
          title: "Unit 04",
          exercises: [
            {
              title: "Listen and review",
              route: "da/danish-i/unit-04/audio",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Transcript",
              route: "da/danish-i/unit-04/transcript",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Core words",
              route: "da/danish-i/unit-04/core-words",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Conversation recall",
              route: "da/danish-i/unit-04/conversation-recall",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Asking the way",
              route: "da/danish-i/unit-04/asking-the-way",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
      ],
    },
  ],
  el: [
    {
      id: "a1",
      title: "Beginner",
      topics: [
        {
          id: "alphabet",
          title: "The alphabet",
          exercises: [
            {
              title: "Letters",
              route: "el/a1/alphabet/letters",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
      ],
    },
  ],
  // Social skills. Plan, methods and sources: data/courses/social/guide.md
  social: [
    {
      id: "communication_mastery",
      code: "CM",
      title: "Communication Mastery",
      topics: [
        {
          id: "m01-presence-and-listening",
          title: "1 · Presence and listening",
          exercises: [
            {
              title: "Start here · How this course works",
              route:
                "social/communication_mastery/m01-presence-and-listening/start-here",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Lesson 1 · Presence comes first",
              route:
                "social/communication_mastery/m01-presence-and-listening/lesson-1-presence",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Lesson 2 · Listening that lands",
              route:
                "social/communication_mastery/m01-presence-and-listening/lesson-2-listening",
              date: "2026-12-30T19:38:32Z",
            },
            {
              title: "Recall · Key ideas",
              route:
                "social/communication_mastery/m01-presence-and-listening/recall",
              date: "2026-12-30T20:09:59Z",
            },
            {
              title: "Situations · What would you do?",
              route:
                "social/communication_mastery/m01-presence-and-listening/situations",
              date: "2026-12-30T19:38:32Z",
            },
          ],
        },
      ],
    },
  ],
  // Mathematics. Plan, template and sources: data/courses/math/guide.md
  math: [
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
  ],
  // One exercise per kind, for trying the views. In German, which every kind supports.
  test: [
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
  ],
  coding: [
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
              date: "2026-12-31T00:27:02Z",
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
  ],
};

/** Finds an exercise and where it sits in its course. */
export function findExercise(route: string) {
  for (const [language, levels] of Object.entries(courses))
    for (const level of levels)
      for (const topic of level.topics)
        for (const exercise of topic.exercises)
          if (exercise.route === route)
            return { language, level, topic, exercise };

  return undefined;
}

/** The link to the exercise after this one in its course, or null after the last. */
export function nextLink(route: string) {
  const found = findExercise(route);

  if (!found) return null;
  const exercises = courses[found.language]
    .flatMap((level) => level.topics)
    .flatMap((topic) => topic.exercises);
  const next = exercises[exercises.indexOf(found.exercise) + 1];

  return next ? `/task/${next.route}` : null;
}

const isoDateTime =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/** Milliseconds since the epoch for a valid ISO date-time with a time zone, else undefined. */
export function parseExerciseDate(date: string) {
  if (!isoDateTime.test(date)) return undefined;
  const time = Date.parse(date);

  return Number.isFinite(time) ? time : undefined;
}

/**
 * Every exercise whose date is the latest valid date in the data, in course order.
 * Invalidly dated exercises are never included.
 */
export function latestExercises(data: Record<string, Level[]> = courses) {
  let latest = -Infinity;
  let found: {
    language: string;
    level: Level;
    topic: Topic;
    exercise: Exercise;
  }[] = [];

  for (const [language, levels] of Object.entries(data))
    for (const level of levels)
      for (const topic of level.topics)
        for (const exercise of topic.exercises) {
          const time = parseExerciseDate(exercise.date);

          if (time === undefined || time < latest) continue;
          if (time > latest) {
            latest = time;
            found = [];
          }
          found.push({ language, level, topic, exercise });
        }

  return found;
}
