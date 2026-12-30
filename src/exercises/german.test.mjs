// Checks the hints after a wrong German answer. Run: node --test src/exercises/german.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { articleOf, diagnoseMistake } from "./german.ts";

test("only a noun on its own has an article to colour", () => {
  assert.equal(articleOf("die Familie"), "die");
  for (const answer of [
    "gehen",
    "die Regeln brechen",
    "Die Familie",
    "Das ist gut.",
  ])
    assert.equal(articleOf(answer), undefined);
});

test("a near miss is named, and other mistakes aren't", () => {
  for (const [submitted, expected, hint] of [
    ["der tisch", "der Tisch", /capital/],
    ["Tisch", "der Tisch", /needs its article/],
    ["die Tisch", "der Tisch", /wrong article/],
    ["einen Tisch", "der Tisch", /wrong article/],
    ["gross", "groß", /umlauts/],
    ["die Tuer", "die Tür", /umlauts/],
    ["Ich heisse Anna.", "Ich heiße Anna.", /umlauts/],
  ])
    assert.match(diagnoseMistake(submitted, expected) ?? "", hint, submitted);
  for (const [submitted, expected] of [
    ["der Stuhl", "der Tisch"],
    ["Ich heiße Anna", "Ich heiße Anna."],
    ["Regeln brechen", "die Regeln brechen"],
  ])
    assert.equal(diagnoseMistake(submitted, expected), undefined, submitted);
});
