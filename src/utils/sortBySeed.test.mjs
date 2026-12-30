// Checks the seeded random order. Run: node --test src/utils/sortBySeed.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import { sortBySeed } from "./sortBySeed.ts";

const same = (text) => text;

test("every order is equally likely, and the list itself doesn't change", () => {
  for (const list of [
    ["der", "die", "das"],
    ["könnten", "konnten", "können"],
  ]) {
    const original = [...list];
    const seen = {};

    for (let i = 0; i < 60000; i++) {
      const order = sortBySeed(list, Math.random(), same).join();

      seen[order] = (seen[order] ?? 0) + 1;
    }
    assert.deepEqual(list, original);
    assert.equal(Object.keys(seen).length, 6);
    // 10,000 expected each; 500 is over five standard deviations
    for (const count of Object.values(seen))
      assert.ok(Math.abs(count - 10000) < 500, JSON.stringify(seen));
  }
});

test("a seed always gives the same order, wherever the items start", () => {
  const list = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
  const id = (item) => item.id;

  for (let i = 0; i < 100; i++) {
    const seed = Math.random();
    const order = sortBySeed(list, seed, id);

    assert.deepEqual(sortBySeed(list, seed, id), order);
    assert.deepEqual(sortBySeed([...list].reverse(), seed, id), order);
  }
});
