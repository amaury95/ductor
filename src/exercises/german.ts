/* What the typing exercise knows about German. No imports, so the tests can run this file in Node. */

export type Article = "der" | "die" | "das";

/** A noun on its own, such as "die Familie". Phrases ("die Regeln brechen") may be plural. */
const noun = /^(der|die|das) (\S+)$/;

/** The article of a noun answer; undefined for any other answer. */
export const articleOf = (answer: string) =>
  noun.exec(answer)?.[1] as Article | undefined;

/** Any determiner a learner might put in front of the noun instead. */
const determiner =
  /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines) /;

/** How umlauts and ß are written without them: plain ("u") or spelled out ("ue"). */
const umlautFallbacks: Record<string, [plain: string, spelled: string]> = {
  ä: ["a", "ae"],
  ö: ["o", "oe"],
  ü: ["u", "ue"],
  ß: ["ss", "ss"],
};

/**
 * Names a near miss the learner can fix, or nothing when the answer is simply different.
 * Expects a wrong answer, normalized like the expected one.
 */
export function diagnoseMistake(
  submitted: string,
  expected: string,
): string | undefined {
  const given = submitted.toLocaleLowerCase("de-DE");
  const target = expected.toLocaleLowerCase("de-DE");

  if (given === target) return "Check the capital letters.";

  if (articleOf(expected)) {
    const givenNoun = given.replace(determiner, "");

    if (givenNoun === target.replace(determiner, ""))
      return givenNoun === given
        ? "Right noun — it just needs its article."
        : "Right noun, wrong article.";
  }

  const withoutUmlauts = (form: 0 | 1) =>
    target.replace(/[äöüß]/g, (letter) => umlautFallbacks[letter][form]);

  // Without umlauts in the target, both forms are the target itself, handled above
  return given === withoutUmlauts(0) || given === withoutUmlauts(1)
    ? "So close — check the umlauts and ß."
    : undefined;
}
