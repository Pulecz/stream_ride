// The parts of the page that need no browser: what it runs on, the scores, the two languages, the best pictures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { device } from "./device.js";
import { addPictures, addScore, readAlbum, readScores, savedLanguage, saveLanguage } from "./scores.js";
import { ACTS, EVENTS, LESSONS, newRide, VALUE } from "./rules.js";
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

const KEPT = ["goat", "ufo", "crash"], jpeg = (text) => `data:image/jpeg;base64,${btoa(text)}`, taken = (kind, brought, text = kind + brought) => ({ kind, brought, picture: jpeg(text) });

test("F5 the album keeps the best picture of each kind from ride to ride", () => {
  const store = shelf(); assert.deepEqual(readAlbum(KEPT, store), {});
  assert.deepEqual(addPictures([taken("goat", 20), taken("crash", 5)], KEPT, store).fresh, ["goat", "crash"]);
  const next = addPictures([taken("goat", 12), taken("crash", 9), taken("ufo", 90), taken("moon", 3)], KEPT, store); assert.deepEqual(next.fresh, ["ufo"]); assert.equal(next.saved, true);
  const all = readAlbum(KEPT, store); assert.deepEqual(all, next.album); assert.deepEqual(Object.fromEntries(Object.entries(all).map(([kind, { picture }]) => [kind, picture])), { goat: jpeg("goat20"), crash: jpeg("crash9"), ufo: jpeg("ufo90") });
});

test("F5 a broken, foreign, full or forbidden store never stops the album", () => {
  const first = shelf(); addPictures([taken("goat", 20)], KEPT, first); const key = [...first.all.keys()][0]; assert.match(key, /^stream-ride\.album/);
  const foreign = ["", "{", "null", "[]", "7", '{"goat":null}', '{"goat":{"brought":"9","picture":"data:image/jpeg;base64,AAAA"}}', '{"goat":{"brought":9,"picture":"https://example.org/a.jpg"}}', '{"goat":{"brought":9,"picture":"data:image/svg+xml;base64,AAAA"}}', '{"goat":{"brought":9}}'];
  for (const text of foreign) { const s = shelf({ [key]: text }); assert.deepEqual(readAlbum(KEPT, s), {}, text); assert.deepEqual(addPictures([taken("goat", 5)], KEPT, s).fresh, ["goat"], text); assert.ok(readAlbum(KEPT, s).goat, text); }
  const full = { getItem: first.getItem, setItem() { throw new Error("full"); } }, told = addPictures([taken("ufo", 90)], KEPT, full);
  assert.equal(told.saved, false); assert.ok(told.album.ufo && told.album.goat, "this ride still shows it"); assert.deepEqual(Object.keys(readAlbum(KEPT, full)), ["goat"], "what was there stays");
  const forbidden = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); } }; for (const s of [forbidden, null]) { const { album, saved } = addPictures([taken("goat", 5)], KEPT, s); assert.equal(saved, false); assert.ok(album.goat); }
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
    for (const lesson of LESSONS) for (const how of ["keys", "gamepad", "touch"]) assert.ok(words.lessons[lesson] && words.how[how][lesson], `${words.code} ${lesson} ${how}`);
    for (const over of ["bored", "cracked", "arrived"]) assert.ok(words.ends[over], over);
    assert.ok(words.acts.film.goat.includes(String(ACTS.filmFor)), "the seconds in the words are those of the rules");
  }
});

