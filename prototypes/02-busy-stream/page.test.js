// The parts of the page that need no browser: what it runs on, the scores, the two languages, the best pictures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { device } from "./device.js";
import { addScore, readScores, savedLanguage, saveLanguage } from "./scores.js";
import { ACTS, EVENTS, newRide, VALUE } from "./rules.js";
import { words as english } from "./words.js";
import { words as korean } from "./words.ko.js";

const shelf = (start = {}) => { const all = new Map(Object.entries(start)); return { getItem: (key) => all.get(key) ?? null, setItem: (key, value) => all.set(key, String(value)), all }; };
const ride = (score, at = score) => ({ score, viewers: 1, metres: 2, falls: 0, at, name: "nobody asked for this" });

test("a phone or a tablet is touch, everything with an exact main pointer is a desktop", () => {
  const asked = []; const match = (coarse) => (query) => { asked.push(query); return { matches: query === "(pointer: coarse)" && coarse }; };
  assert.equal(device(match(true)), "touch"); assert.equal(device(match(false)), "desktop"); assert.ok(asked.every((query) => query === "(pointer: coarse)"));
});

test("the ten best rides are kept in order, all rides are counted", () => {
  const store = shelf(); assert.deepEqual(readScores(store), { rides: 0, best: [] });
  assert.equal(addScore(ride(50), store).place, 0); assert.equal(addScore(ride(90), store).place, 0); assert.equal(addScore(ride(70), store).place, 1);
  for (let score = 100; score < 110; score++) addScore(ride(score), store);
  const { rides, best } = readScores(store); assert.equal(rides, 13); assert.deepEqual(best.map((r) => r.score), [109, 108, 107, 106, 105, 104, 103, 102, 101, 100]);
  assert.equal(addScore(ride(3), store).place, -1); assert.equal(readScores(store).rides, 14);
  assert.equal(addScore(ride(109, 999), store).place, 1, "the older of two equal rides stays first");
  assert.ok(![...store.all.values()].some((text) => text.includes("nobody")), "only the numbers are kept");
});

test("a broken, foreign or forbidden store never stops the game", () => {
  const key = [...(() => { const s = shelf(); addScore(ride(1), s); return s.all.keys(); })()][0]; assert.match(key, /^stream-ride\./);
  for (const text of ["", "{", "null", "[]", "{\"rides\":\"x\",\"best\":[1,null,{\"score\":\"9\"}]}", "{\"rides\":2}"]) { const s = shelf({ [key]: text }); assert.equal(addScore(ride(5), s).place, 0, text); }
  const forbidden = { getItem() { throw new Error("no"); }, setItem() { throw new Error("full"); } };
  for (const s of [forbidden, null]) { const told = addScore(ride(5), s); assert.equal(told.saved, false); assert.equal(told.place, 0); assert.equal(savedLanguage(s), null); saveLanguage("ko", s); }
  const s = shelf(); saveLanguage("ko", s); assert.equal(savedLanguage(s), "ko");
});

test("both languages say the same things", () => {
  const compare = (a, b, path) => {
    assert.equal(typeof a, typeof b, path);
    if (typeof a === "function") { assert.equal(a.length, b.length, path); return; }
    if (typeof a !== "object") { assert.equal(a === "", b === "", path); return; }
    assert.deepEqual(Object.keys(a), Object.keys(b), path); for (const key of Object.keys(a)) compare(a[key], b[key], `${path}.${key}`);
  };
  compare(english, korean, "words");
  const told = { most: 11, viewers: 22, metres: 33, length: 44, falls: 55 };
  for (const words of [english, korean]) { for (const n of Object.values(told)) assert.ok(words.numbers(told).includes(n), `${words.code} ${n}`); for (const gift of words.gifts) assert.ok(gift("toast").includes("toast")); assert.ok(words.rides(7).includes("7")); }
});

test("whatever the rules can ask for has words", () => {
  const kinds = [...new Set(newRide(1).things.map((thing) => thing.kind))].filter((kind) => ["goat", "fan", "soup", "puddle"].includes(kind)); // these a viewer asks for by name
  for (const words of [english, korean]) {
    for (const kind of [...kinds, "sunset"]) assert.ok(words.acts.film[kind] && words.kinds[kind], `${words.code} ${kind}`);
    for (const what of [...EVENTS, "toilet"]) assert.ok(words.acts[what], `${words.code} ${what}`);
    for (const kind of Object.keys(VALUE)) assert.ok(words.kinds[kind], `${words.code} ${kind}: a picture of it needs a name`);
    for (const over of ["bored", "cracked", "arrived"]) assert.ok(words.ends[over], over);
    assert.ok(words.acts.film.goat.includes(String(ACTS.filmFor)), "the seconds in the words are those of the rules");
  }
});

