// The parts of the page that need no browser: what it runs on, the scores, the two languages, the best pictures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { nextPedal } from "./cards.js";
import { device } from "./device.js";
import { proofOf } from "./feedback.js";
import { page, written } from "./korean.js";
import { addPictures, addScore, dayOf, DRAWN, readAlbum, readScores, savedDrawing, savedLanguage, savedLevel, savedQuiet, saveDrawing, saveLanguage, saveLevel, saveQuiet, today } from "./scores.js";
import { pacer } from "./pace.js";
import { ACTS, EVENTS, FORKS, LESSONS, LEVELS, newRide, random, STEP, step, VALUE } from "./rules.js";
import { words as english } from "./words.js";
import { words as korean } from "./words.ko.js";

const shelf = (start = {}) => { const all = new Map(Object.entries(start)); return { getItem: (key) => all.get(key) ?? null, setItem: (key, value) => all.set(key, String(value)), all }; };
const ride = (score, at = score, road = 7) => ({ score, road, viewers: 1, metres: 2, falls: 0, at, name: "nobody asked for this" });

test("a phone or a tablet is touch, everything with an exact main pointer is a desktop", () => {
  const asked = []; const match = (coarse) => (query) => { asked.push(query); return { matches: query === "(pointer: coarse)" && coarse }; };
  assert.equal(device(match(true)), "touch"); assert.equal(device(match(false)), "desktop"); assert.ok(asked.every((query) => query === "(pointer: coarse)"));
});

test("the ten best rides are kept in order, all rides are counted", () => {
  const store = shelf(); assert.deepEqual(readScores(store), { rides: 0, best: [], roads: [] });
  assert.equal(addScore(ride(50), store).place, 0); assert.equal(addScore(ride(90), store).place, 0); assert.equal(addScore(ride(70), store).place, 1);
  for (let score = 100; score < 110; score++) addScore(ride(score), store);
  const { rides, best } = readScores(store); assert.equal(rides, 13); assert.deepEqual(best.map((r) => r.score), [109, 108, 107, 106, 105, 104, 103, 102, 101, 100]);
  assert.equal(addScore(ride(3), store).place, -1); assert.equal(readScores(store).rides, 14);
  assert.equal(addScore(ride(109, 999), store).place, 1, "the older of two equal rides stays first");
  assert.ok(![...store.all.values()].some((text) => text.includes("nobody")), "only the numbers are kept");
});

test("K4 a new stream is the same ride: one line in the list, no new try", () => {
  const store = shelf(), first = addScore({ ...ride(50, 1), road: 9 }, store); assert.equal(first.at, 1); const next = addScore({ ...ride(80, 2), road: 9, again: 1 }, store, first);
  assert.deepEqual([next.tries, next.before, next.rides, next.place], [1, 0, 1, 0]); assert.deepEqual(next.best.map((r) => [r.score, r.again]), [[80, 1]]); const other = addScore({ ...ride(60, 3), road: 9 }, store); assert.deepEqual([other.tries, other.before, other.rides], [2, 80, 2]);
});

test("L1 each level has its own list, and its own tries on a road", () => {
  const store = shelf(), on = (score, level) => addScore({ ...ride(score), road: 9, level }, store); on(50, "easy"); on(20, "hard"); const next = on(30, "hard"); assert.deepEqual([next.tries, next.before, next.place, next.best.length], [2, 20, 0, 2]); assert.deepEqual(readScores(store).best.map((r) => r.score), [50]);
  assert.equal(savedLevel(store), null); saveLevel("hard", store); assert.equal(savedLevel(store), "hard"); assert.equal(savedLevel(null), null); saveLevel("hard", null);
});

test("G7 today's road is the same everywhere until midnight at Greenwich, and each road counts its own tries", () => {
  const noon = Date.UTC(2026, 11, 31, 12), midnight = Date.UTC(2027, 0, 1); assert.equal(today(noon), today(midnight - 1)); assert.equal(today(midnight), today(noon) + 1);
  assert.equal(new Date(dayOf(today(noon))).toISOString().slice(0, 10), "2026-12-31"); assert.equal(dayOf(DRAWN), null); assert.equal(dayOf(7), null); assert.ok(today(Date.UTC(2200, 0, 1)) < DRAWN);
  const store = shelf(), told = (score, road) => { const { tries, before, place } = addScore(ride(score, score, road), store); return [tries, before, place]; };
  assert.deepEqual(told(50, 1), [1, 0, 0]); assert.deepEqual(told(40, 1), [2, 50, 1]); assert.deepEqual(told(45, 2), [1, 0, 1]); assert.deepEqual(told(60, 1), [3, 50, 0]); assert.deepEqual(told(5, 1), [4, 60, 4]);
  for (let road = 100; road < 200; road++) addScore(ride(1, 1, road), store); assert.equal(readScores(store).roads.length, 60); assert.deepEqual(told(3, 1), [1, 0, 5], "an old road is forgotten, the store does not grow for ever");
});

test("a broken, foreign or forbidden store never stops the game", () => {
  const key = [...(() => { const s = shelf(); addScore(ride(1), s); return s.all.keys(); })()][0]; assert.match(key, /^stream-ride\./);
  for (const text of ["", "{", "null", "[]", "{\"rides\":\"x\",\"best\":[1,null,{\"score\":\"9\"}]}", "{\"rides\":2}", "{\"rides\":1,\"best\":[],\"roads\":[7,null,[7],[7,\"x\",2]]}"]) { const s = shelf({ [key]: text }); assert.equal(addScore(ride(5), s).place, 0, text); }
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

test("the calculation for a text is the one the program expects", async () => {
  assert.equal(await proofOf('{"text":"The goat is too fast.","page":"extra/stream-ride/","website":""}', { hour: 494000, bits: 14 }), "3225");
});

/** A made-up computer: how long a frame takes at each level, and what makes some of them late. One ride after another. Gives back the level after each second. */
function rides(seconds, frame, { least = 6, hand = false, late = 0, each = 60 } = {}) {
  const pace = pacer(least, hand), chance = random(7), levels = []; let at = 0, ends = each;
  while (at < seconds) {
    const takes = frame(pace.level, at) + (chance() < late ? 0.02 : 0), before = pace.level; at += takes; assert.ok(pace.tell(takes) >= before, "nothing comes back during a ride (N10)"); if (levels.length < Math.floor(at)) levels.push(pace.level);
    if (at > ends) { pace.between(); ends += each; }
  }
  return { pace, levels };
}
test("N10 whatever else is late on a computer, the game takes its picture back before the next ride when a poorer one gained nothing", (t) => {
  const { pace, levels } = rides(240, () => 0.0092, { late: 0.069 }), poor = levels.filter((level) => level > 0).length; // the owner's first ride of 2026-12-31: 92 a second, 6.9 percent late
  t.diagnostic(`poor for ${poor} of 240 s in four rides, tried ${pace.vain} times`); assert.equal(levels.at(-1), 0); assert.ok(poor < 60); assert.ok(levels.slice(62).every((level) => level === 0)); assert.equal(pace.vain, 1);
});
test("N10 a computer that is too slow keeps the level that helps, and one that was busy for a while gets everything back before the next ride", () => {
  const weak = rides(300, (level) => 0.030 - 0.004 * level).levels; assert.ok(weak.at(-1) >= 2 && weak.slice(67).every((level) => level >= 2), `${weak}`); // it is tried again once
  const weakest = rides(180, (level) => 0.060 - 0.005 * level); assert.equal(weakest.levels.at(-1), 6); assert.equal(weakest.pace.vain, 0);
  const busy = rides(240, (level, at) => (at > 60 && at < 90 ? 0.028 - 0.003 * level : 0.0057)).levels; assert.ok(busy[58] === 0 && Math.max(...busy.slice(60, 90)) > 0 && busy[118] > 0 && busy[122] === 0 && busy.at(-1) === 0, `${busy}`);
  assert.deepEqual(new Set(rides(120, () => 0.0057, { late: 0.001 }).levels), new Set([0]));
});
test("G11 a warm phone does not take back what it left out because nothing was gained", () => {
  const { pace, levels } = rides(180, () => 0.0167, { least: 5, hand: true, late: 0.06 }); assert.equal(levels.at(-1), 5); assert.equal(pace.vain, 0);
});
test("N10 the page says difficulty, never level, and what it remembers of graphics and sound comes back", () => {
  const all = (words) => Object.values(words).flatMap((w) => (typeof w === "object" ? all(w) : typeof w === "function" ? [] : [w])); assert.deepEqual(all(english).filter((text) => /\\blevel/i.test(text)), []);
  const kept = new Map(), store = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) }; assert.equal(savedDrawing(store), null); assert.equal(savedQuiet(store), false);
  saveDrawing("low", store); saveQuiet(true, store); assert.equal(savedDrawing(store), "low"); assert.equal(savedQuiet(store), true); saveQuiet(false, store); assert.equal(savedQuiet(store), false);
  for (const words of [english, korean]) { assert.deepEqual(Object.keys(words.drawing), ["auto", "low", "high"]); assert.equal(new Set([...Object.values(words.drawing), ...Object.values(words.sound), words.difficulty]).size, 6); }
});

test("V3 the pedals show which one is next: both in turn before the first push, then the other one, and none when it is learnt", () => {
  const ride = newRide(1, false), hands = (pushes = []) => ({ pushes, yaw: 0, pitch: 0, brake: false, voice: false });
  const seen = []; for (let i = 0; i < 4 / STEP; i++) { step(ride, hands()); const lit = nextPedal(ride); if (seen.at(-1)?.lit !== lit) seen.push({ lit, for: 0 }); seen.at(-1).for += STEP; }
  assert.deepEqual(seen.map((one) => one.lit), [-1, 1, -1, 1, -1, 1]); for (const one of seen.slice(0, -1)) assert.ok(Math.abs(one.for - 0.7) < 2 * STEP, `lit for ${one.for}`);
  let side = 1; while (ride.lesson?.what === "pedal") { step(ride, hands([side])); if (ride.lesson) assert.equal(nextPedal(ride), -side); side = -side; for (let i = 0; i < 40; i++) step(ride, hands()); }
  assert.ok(ride.pushes >= 4); assert.equal(nextPedal(ride), 0);
  const taught = newRide(1, true); step(taught, hands()); assert.equal(nextPedal(taught), -1, "also for whoever has learnt it: nobody has pushed yet"); step(taught, hands([1])); assert.equal(nextPedal(taught), 0);
  assert.equal(nextPedal({ ...taught, tape: { last: 0 } }), -1); assert.equal(nextPedal({ ...taught, tape: { last: -1 } }), 1);
});

test("both languages say the same things", () => {
  const compare = (a, b, path) => {
    assert.equal(typeof a, typeof b, path);
    if (typeof a === "function") { assert.equal(a.length, b.length, path); return; }
    if (typeof a !== "object") { assert.equal(a === "", b === "", path); return; }
    assert.deepEqual(Object.keys(a), Object.keys(b), path); for (const key of Object.keys(a)) compare(a[key], b[key], `${path}.${key}`);
  };
  compare(english, korean, "words");
  const told = { most: 11, viewers: 22, metres: 33, length: 44, falls: 55 }, sent = { score: 66, road: "ROAD", level: "LEVEL", metres: 77, length: 88, falls: 99, tries: 111 };
  for (const words of [english, korean]) for (const what of Object.values(sent)) assert.ok(words.text(sent).includes(what), `${words.code} ${what}`);
  for (const words of [english, korean]) { for (const n of Object.values(told)) assert.ok(words.numbers(told).includes(n), `${words.code} ${n}`); for (const gift of words.gifts) assert.ok(gift("toast").includes("toast")); assert.ok(words.rides(7).includes("7")); }
});

test("V6 the page with both languages side by side holds every sentence of today", () => {
  const sentences = (words) => Object.values(words).reduce((n, w) => n + (typeof w === "object" ? sentences(w) : w === "" ? 0 : 1), 0);
  assert.equal(page().split("\n").filter((line) => line.startsWith("| `")).length, sentences(english) - 2, "all but the code and the name of the language");
  assert.ok(!/undefined|NaN|=>/.test(page())); assert.equal(written(), page(), "docs/korean.md is old: make -C prototypes/02-busy-stream korean");
});

test("whatever the rules can ask for has words", () => {
  const kinds = [...new Set(newRide(1).things.map((thing) => thing.kind))].filter((kind) => ["goat", "fan", "soup", "puddle"].includes(kind)); // these a viewer asks for by name
  for (const words of [english, korean]) {
    for (const kind of [...kinds, "sunset"]) assert.ok(words.acts.film[kind] && words.kinds[kind], `${words.code} ${kind}`);
    for (const what of [...EVENTS, "toilet"]) assert.ok(words.acts[what], `${words.code} ${what}`);
    for (const kind of Object.keys(VALUE)) assert.ok(words.kinds[kind], `${words.code} ${kind}: a picture of it needs a name`);
    for (const lesson of [...LESSONS, "other"]) for (const how of ["keys", "gamepad", "touch"]) assert.ok(words.lessons[lesson] && words.how[how][lesson], `${words.code} ${lesson} ${how}`);
    for (const level of Object.keys(LEVELS)) assert.ok(words.levels[level] && words.levelsHow[level] && words.best(words.levels[level]).includes(words.levels[level]), `${words.code} ${level}`);
    assert.equal(words.forks.length, FORKS.length); for (const { sign, left, right } of words.forks) for (const said of [sign, left, right]) assert.ok(said.length === 2 && said.every(Boolean), `${words.code}: a crossing says nothing`);
    for (const over of ["bored", "cracked", "arrived"]) assert.ok(words.ends[over], over);
    assert.ok(words.acts.film.goat.includes(String(ACTS.filmFor)), "the seconds in the words are those of the rules");
  }
});

