import { test } from "node:test";
import assert from "node:assert/strict";
import { createBracket, recordResult, readyMatches, seedOrder } from "../src/index.js";

test("seedOrder balances favourites across halves", () => {
  assert.deepEqual(seedOrder(8), [1, 8, 4, 5, 2, 7, 3, 6]);
});

test("8 teams: seed 1 faces seed 8, all matches ready", () => {
  const teams = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const b = createBracket(teams);
  assert.equal(b.size, 8);
  assert.equal(b.rounds.length, 3);
  assert.deepEqual([b.rounds[0][0].home, b.rounds[0][0].away], ["A", "H"]);
  assert.equal(readyMatches(b).length, 4);
});

test("6 teams: top seeds get byes and advance automatically", () => {
  const b = createBracket(["A", "B", "C", "D", "E", "F"]);
  assert.equal(b.size, 8);
  const semifinalists = b.rounds[1].flatMap((m) => [m.home, m.away]).filter(Boolean);
  assert.ok(semifinalists.includes("A"));
  assert.ok(semifinalists.includes("B"));
});

test("playing through produces a champion", () => {
  const b = createBracket(["A", "B", "C", "D"]);
  recordResult(b, "R1M1", "A");
  recordResult(b, "R1M2", "B");
  assert.equal(readyMatches(b)[0].id, "R2M1");
  recordResult(b, "R2M1", "B");
  assert.equal(b.champion, "B");
});

test("shuffle is reproducible with a seeded random source", () => {
  let s = 42;
  const random = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const a = createBracket(["A", "B", "C", "D"], { shuffle: true, random });
  s = 42;
  const b = createBracket(["A", "B", "C", "D"], { shuffle: true, random });
  assert.deepEqual(a.rounds[0], b.rounds[0]);
});

test("invalid input is rejected", () => {
  assert.throws(() => createBracket(["only-one"]), RangeError);
  assert.throws(() => createBracket(["A", "A"]), RangeError);
  const b = createBracket(["A", "B"]);
  assert.throws(() => recordResult(b, "R1M1", "Z"), RangeError);
  assert.throws(() => recordResult(b, "R9M9", "A"), RangeError);
});
