// The bar of P2, C1, C4, E1 to E5, F1 to F4, G, K and L (README), and what the rules promise. `node --test` plays whole rides without a picture.
import assert from "node:assert/strict";
import { availableParallelism } from "node:os";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { gallop, hammer, metronome, monkey, person } from "./bots.js";
import { asks, makeCards } from "./cards.js";
import { gait, rests } from "./gait.js";
import { ACTS, AIM, aimAt, another, bend, BATTERY, bendTo, clock, CRASH, DISH, FLAGS, FORKS, goOn, guide, hears, HEDGE, inFork, laneOf, LEVELS, middle, pathOf, reach, second, EASY, EVENTS, ground, inFrame, isLive, LENGTH, TRUCK, LESSONS, look, newRide, phone, phoneOf, PHONES, place, PLANET, RESCUE, RIDE, riderThing, ROAD, roadOf, score, step, STEP, TAPE, thingPoint, time, TRAIN, TUNNEL, VOICE } from "./rules.js";

const state = (ride) => JSON.stringify({ ...ride, events: [] });
const none = { pushes: [], yaw: 0, pitch: 0 };
const RIDES = 300, count = (rides, why) => rides.filter((ride) => ride.over === why).length;
const falls = (rides) => rides.reduce((sum, ride) => sum + ride.falls.length, 0) / rides.length;

/** 300 rides of each kind, shared among a few processors: never more than four, since the PC has other work too. */
async function playAll(kinds) {
  const jobs = kinds.flatMap((kind) => Array.from({ length: 12 }, (_, i) => ({ kind, from: 1 + (i * RIDES) / 12, to: 1 + ((i + 1) * RIDES) / 12 }))), played = {};
  const work = async () => {
    const worker = new Worker(new URL("./bar.worker.js", import.meta.url));
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { rides, firsts } = await new Promise((done, fail) => { worker.once("message", done); worker.once("error", fail); worker.postMessage(job); }); worker.removeAllListeners("error");
      (played[job.kind] ??= []).push(...rides); if (firsts.length) (played[job.kind.replace(" again", "")] ??= []).push(...firsts);
    }
    await worker.terminate();
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(4, availableParallelism() >> 1)) }, work));
  return played;
}
const NEVER = ["road", "loud", "lost"], [TRUCKS, WILD] = FORKS;
const played = await playAll([...NEVER.flatMap((kind) => [`${kind} again`, `${kind} normal`, `${kind} hard`]), "both", "both hard", "phone", "wild", "danger", "eats", "hand left", "hand again", "hand normal", "hand hard"]);
const alone = Object.entries(played).filter(([kind]) => !kind.endsWith(" again")).flatMap(([, rides]) => rides); // without a new stream
const flat = (seed, hands) => { const ride = newRide(seed); ride.things = []; ride.acts = []; let worst = 0; for (let i = 0; i < 7200; i++) { ride.s = 120; ride.x = bend(120); ride.viewers = 100; step(ride, hands()); worst = Math.max(worst, Math.abs(ride.lean)); } return { ride, worst }; };
const quiet = (seed) => Object.assign(newRide(seed), { things: [], acts: [], nextCheek: 1e9, asked: true, way: 1, took: 1 }); // and the way at the first crossing is chosen

test("C1 every push does something, and who hammers like the owner did stays up", (t) => {
  let worst = 0, speed = 0, even = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const { ride, worst: lean } = flat(seed, hammer(seed)); assert.equal(ride.falls.length, 0, `seed ${seed}`);
    worst = Math.max(worst, lean); speed += ride.v / 20; const calm = flat(seed, metronome(seed)); assert.equal(calm.ride.falls.length, 0, `rhythm, seed ${seed}`); even += calm.ride.v / 20;
  }
  t.diagnostic(`worst lean ${worst.toFixed(2)} of 0.75; ${speed.toFixed(1)} m/s hammering, ${even.toFixed(1)} m/s in rhythm`);
  assert.ok(speed <= even * 1.05, "hammering is faster than riding");
  for (const wait of [1, 5, 12, 24, 60]) for (const side of [-1, 1]) { // steps between two pushes
    const ride = quiet(3); ride.v = 4; step(ride, { ...none, pushes: [1] }); for (let i = 1; i < wait; i++) step(ride, none);
    const other = structuredClone(ride); step(ride, { ...none, pushes: [side] }); step(other, none);
    assert.ok(ride.v > other.v && side * (ride.leanTo - other.leanTo) > 0 && ride.pushes === 2, `${side} after ${wait} steps`);
  }
});

test("G1 no lesson goes before its action was done, also for who presses anything, and nobody leaves before 100 m", (t) => {
  let long = 0, all = 0, lucky = 0;
  for (let seed = 1; seed <= 60; seed++) for (const kind of ["monkey", "both"]) {
    const ride = newRide(seed, false), hands = kind === "monkey" ? monkey(seed) : person(ride, seed), did = {}, done = []; let now = null;
    while (ride.lessons.length && time(ride) < 240 && !ride.over) {
      const was = ride.viewers, given = hands(), side = given.pushes.at(-1); if (ride.s >= EASY) ride.viewers = Math.max(ride.viewers, 100); step(ride, given); if (ride.s < EASY) assert.ok(ride.viewers >= was, `${kind} ${seed}: somebody left at ${ride.s.toFixed(0)} m`);
      if (now === "pedal" && side && side !== did.side) did.pedal = (did.pedal ?? 0) + 1; if (side) did.side = side; if (now === "aim" && ride.inPicture) did.aim = 1; if (given.voice) did.thanks = did.scream = 1; if (now === "brake" && given.brake) did.brake = 1;
      for (const event of ride.events.splice(0)) { if (event.type === "lesson") { now = event.what; did.thanks = did.scream = 0; } if (event.type === "act") assert.ok(event.what === "gift" && now === "thanks", `${event.what} during a lesson`); if (event.type === "learnt") { assert.equal(event.what, now); assert.ok(did[now] >= (now === "pedal" ? 3 : 1), `${kind} ${seed}: ${now} without doing it`); done.push(now); now = null; } }
    }
    if (kind === "both") assert.deepEqual(done, LESSONS, `${kind} ${seed}`); else { assert.deepEqual(done, LESSONS.slice(0, done.length)); lucky += done.length === LESSONS.length ? 1 : 0; } long = Math.max(long, kind === "both" ? time(ride) : 0); all += kind === "both" ? ride.s / 60 : 0;
  }
  t.diagnostic(`who presses anything gets through the lesson in ${lucky} of 60 rides`);
  t.diagnostic(`a person has learnt everything after ${all.toFixed(0)} m, at the latest after ${long.toFixed(0)} s; most viewers lost before ${EASY} m in ${Object.values(played).flat().length} rides: ${Math.max(...Object.values(played).flat().map((ride) => ride.early)).toFixed(3)}`);
  assert.ok(alone.every((ride) => ride.early <= 1e-9));
  const nobody = newRide(1, false); for (let i = 0; i < 60 / STEP; i++) step(nobody, none); assert.equal(nobody.lesson.what, "pedal"); assert.equal(nobody.viewers, 100);
  const road = (taught) => JSON.stringify([newRide(5, taught).things, newRide(5, taught).acts.filter((act) => act.s >= EASY)]); assert.equal(road(true), road(false), "the same road for whoever learns");
});

test("G10 left, right, left, right goes straight in any rhythm", (t) => {
  /** Metres aside after five seconds of flat, straight road, on average over 200 winds; and how often it fell. */
  const drift = (quick, slow, first) => {
    let sum = 0, fell = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const ride = quiet(seed), hands = gallop(quick, slow, first); ride.v = 4.5; ride.s = 20;
      for (let i = 0; i < 5 / STEP; i++) { const x = (ride.x = bend(20)); ride.s = 20; ride.viewers = 100; step(ride, hands()); if (ride.crash) { fell += 1; break; } sum += (ride.x - x - RIDE.follows * bendTo(20) * ride.v * STEP) / 200; }
    }
    return { aside: Math.abs(sum), fell };
  };
  const seen = [[0.3, 0.3], [0.2, 0.3], [0.15, 0.3], [0.12, 0.28], [0.1, 0.3]].flatMap(([quick, slow]) => [drift(quick, slow, -1), drift(quick, slow, 1)]), most = Math.max(...seen.map((d) => d.aside));
  t.diagnostic(`at most ${most.toFixed(2)} m aside in 5 s, falls ${seen.reduce((sum, d) => sum + d.fell, 0)} of 2000`); assert.ok(most < 1); assert.ok(seen.every((d) => d.fell === 0));
});

test("E2, L1 who never films loses the stream, on 300 of 300 on every level, also when it shouts, eats and brakes", (t) => {
  for (const kind of NEVER) for (const eyes of [kind, `${kind} normal`, `${kind} hard`]) { t.diagnostic(`${eyes}: arrived ${count(played[eyes], "arrived")} of ${RIDES}, the longest came ${Math.round(Math.max(...played[eyes].map((ride) => ride.s)))} of ${Math.round(LENGTH)} m`); assert.equal(count(played[eyes], "arrived"), 0, eyes); }
});

test("L1, N9 three levels: a rider like the owner gets round on so many of 300, without a checkpoint, and a good one on hard too", (t) => {
  for (const [level, least, most] of [["normal", 120, 165], ["hard", 80, 115]]) {
    const kind = "hand", rides = played[`${kind} ${level}`], arrived = count(rides, "arrived"), soon = rides.filter((ride) => ride.over !== "arrived" && ride.s < 200).length;
    t.diagnostic(`${kind} ${level}: ${arrived} of ${RIDES} arrive, ${soon} end before 200 m`); assert.ok(arrived >= least && arrived <= most, `${kind} ${level}: ${arrived}`);
  }
  t.diagnostic(`both hard: ${count(played["both hard"], "arrived")} of ${RIDES} arrive`); assert.ok(count(played["both hard"], "arrived") >= 150);
});

test("L1 the road is the same on every level, apart from more holes; normal keeps half of the viewers, hard has no flags and two things at once", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const [easy, normal, hard] = Object.keys(LEVELS).map((level) => newRide(seed, true, level)), more = (ride) => ride.things.slice(easy.things.length);
    for (const ride of [normal, hard]) { assert.deepEqual(ride.acts.map((act) => [act.s, act.what]), easy.acts.map((act) => [act.s, act.what])); assert.deepEqual(ride.things.slice(0, easy.things.length), easy.things); assert.ok(more(ride).every((o) => o.kind === "hole" && o.s > EASY)); }
    assert.deepEqual([more(normal).length, more(hard).length], [0, LEVELS.hard.holes], `${seed}`);
  }
  const past = (level) => { const ride = Object.assign(newRide(3, true, level), { s: FLAGS[0] - 1, v: 5, viewers: 400, acts: [], things: [] }); ride.x = bend(ride.s); while (ride.s < FLAGS[0] + 2 && !ride.over) step(ride, none); return ride; };
  const [easy, normal, hard] = Object.keys(LEVELS).map(past); assert.ok(goOn(easy).viewers > 390); assert.ok(Math.abs(goOn(normal).viewers - 0.5 * normal.saved.viewers) < 1e-9); assert.equal(hard.saved, null); assert.equal(hard.flag, 0);
  const two = Object.assign(quiet(3), { level: "hard", s: 120, x: bend(120), viewers: 200, interest: 1, happened: ["wind"], acts: [{ s: 100, what: "still" }] }), seen = []; for (let i = 0; i < 4 / STEP && !two.also; i++) { step(two, none); seen.push(...two.events.splice(0)); }
  assert.ok(two.also && two.act?.what === "still" && seen.some((e) => e.type === "act" && e.also)); step(two, { ...none, voice: true }); assert.ok(!two.also && two.act?.what === "still" && two.earned.thanks > 0, "a thank-you ends only the present");
});

test("E3 who films, steers, brakes, thanks and takes dares gets round on 270 of 300", (t) => {
  const rides = played.both, scores = rides.map((ride) => ride.score).sort((a, b) => a - b);
  t.diagnostic(`arrived ${count(rides, "arrived")} of ${RIDES}, ${Math.round(rides.reduce((sum, ride) => sum + ride.seconds, 0) / RIDES)} s, score ${scores[30]} to ${scores[270]} without the ends`);
  t.diagnostic(`falls a ride: ${falls(rides).toFixed(2)}, with eyes on the phone only ${falls(played.phone).toFixed(2)}`);
  assert.ok(count(rides, "arrived") >= 270); assert.ok(falls(played.phone) >= 2 * falls(rides));
});

test("F3 no stretch of 20 m holds the first fall of more than 30 of 300 rides", (t) => {
  const first = played.both.flatMap((ride) => ride.falls.slice(0, 1)), most = Math.max(...Array.from({ length: Math.ceil(LENGTH) }, (_, from) => first.filter((fall) => fall.s >= from && fall.s < from + 20).length));
  t.diagnostic(`${first.length} of ${RIDES} rides have a fall; at most ${most} first falls within 20 m`); assert.ok(most <= 30);
});

test("C4 the first 100 metres forgive holes, balance and fans", (t) => {
  const early = Object.values(played).flat().flatMap((ride) => ride.falls).filter((fall) => fall.s < EASY), kinds = early.map((fall) => fall.cause);
  t.diagnostic(`falls before ${EASY} m in ${Object.keys(played).length * RIDES} rides: ${early.length} (${[...new Set(kinds)].join(", ")})`);
  for (const cause of ["hole", "balance", "fan"]) assert.ok(!kinds.includes(cause), cause);
});

test("E1 the brake stops from normal speed within 5 m, and who sits upright stays up", (t) => {
  let longest = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const ride = quiet(seed), hands = metronome(seed); ride.s = 110; ride.x = bend(110);
    while (time(ride) < 8) { step(ride, hands()); ride.x = bend(ride.s); } ride.v = 6;
    const from = ride.s; let steps = 0; while (ride.v > 0.05 && steps++ < 600) step(ride, { ...none, brake: true });
    longest = Math.max(longest, ride.s - from); assert.equal(ride.falls.length, 0, `seed ${seed}`); assert.ok(ride.still > 0);
  }
  t.diagnostic(`longest way to a stop from 6 m/s: ${longest.toFixed(1)} m`); assert.ok(longest <= 5);
  const lean = (brake) => { const ride = quiet(3); ride.s = 120; ride.x = bend(120); ride.v = 6; ride.lean = 0.3; for (let i = 0; i < 40; i++) step(ride, { ...none, brake }); return ride.lean; };
  assert.ok(lean(true) > lean(false) + 0.02, "leaning while braking wobbles more");
});

test("E4 the road is drawn: every event in 75 to 240 of 300 rides, and no ride like the one before", (t) => {
  const kinds = [...EVENTS, "toilet"], seen = Object.fromEntries(kinds.map((what) => [what, played.both.filter((ride) => ride.happened.some((act) => act.what === what)).length]));
  t.diagnostic(`${Object.entries(seen).map((pair) => pair.join(" ")).join(", ")}, gift ${played.both.filter((ride) => ride.happened.some((act) => act.what === "gift")).length} of ${RIDES}`);
  for (const what of kinds) assert.ok(seen[what] >= 75 && seen[what] <= 240, `${what}: ${seen[what]}`);
  assert.equal(Object.values(played).flat().reduce((sum, ride) => sum + ride.twice, 0), 0, "two events at once");
  let last = [], lists = [], news = 0; // one device, 300 rides in a row
  for (let i = 1; i <= RIDES; i++) { const { drawn } = newRide(another(last, 1000 * i)); lists.push([...drawn].sort().join()); news += drawn.filter((what) => !last.includes(what)).length / RIDES; last = drawn; }
  const same = lists.filter((list, i) => i && list === lists[i - 1]).length, before = lists.filter((list, i) => i > 1 && list === lists[i - 2]).length;
  t.diagnostic(`${new Set(lists).size} different lists in ${RIDES} rides in a row; ${news.toFixed(1)} events a ride were not in the one before; same as the one before that: ${before}`);
  assert.equal(same, 0); assert.ok(before <= 3);
});

test("E5 who brakes meets no train and no sheep, who has no brake meets the barrier, and nothing new comes early", (t) => {
  const hits = (rides, cause) => rides.filter((ride) => ride.falls.some((fall) => fall.cause === cause)).length, met = (rides, what) => rides.filter((ride) => ride.happened.some((act) => act.what === what)).length;
  t.diagnostic(`with a brake: barrier ${hits(played.both, "barrier")} of ${met(played.both, "train")}, sheep ${hits(played.both, "sheep")} of ${met(played.both, "sheep")}; without: barrier ${hits(played.wild, "barrier")} of ${met(played.wild, "train")}, sheep ${hits(played.wild, "sheep")} of ${met(played.wild, "sheep")}`);
  assert.equal(hits(played.both, "barrier"), 0); assert.equal(hits(played.both, "sheep"), 0);
  assert.ok(hits(played.wild, "barrier") >= 0.9 * met(played.wild, "train"));
  for (const ride of Object.values(played).flat()) for (const act of ride.happened) assert.ok(act.s >= EASY || act.what === "gift", `${act.what} at ${act.s}`);
});

test("the same seed and the same hands give the same ride at 30, 60 and 144 frames", () => {
  for (const seed of [1, 7, 19]) {
    const script = [], first = newRide(seed), hands = person(first, seed);
    while (!first.over) { const now = hands(); script.push(now); step(first, now); }
    for (const frames of [30, 60, 144]) {
      const ride = newRide(seed), run = clock(ride, (i) => script[i] ?? none);
      while (!ride.over) run(1 / frames);
      assert.equal(state(ride), state(first), `seed ${seed} at ${frames}`);
    }
  }
  assert.notEqual(state(newRide(1)), state(newRide(2)));
});

test("one side again and again is a fall", () => {
  const ride = quiet(3); ride.s = 120; ride.x = bend(120); ride.v = 5;
  for (let i = 0; i < 600 && !ride.crash; i++) step(ride, { ...none, pushes: i % 40 === 0 ? [1] : [] });
  assert.equal(ride.falls[0]?.cause, "balance"); assert.equal(ride.crash.side, 1);
});

test("thank you: the quicker the more, too late costs, and it is no scream", () => {
  const given = (wait) => { const ride = quiet(5); ride.s = 120; ride.interest = 1; ride.acts = [{ s: 100, what: "gift" }]; step(ride, none); assert.equal(ride.act.what, "gift");
    for (let i = 0; i < wait / STEP; i++) step(ride, none); const before = ride.viewers; ride.events.length = 0; step(ride, { ...none, voice: true }); return { ride, paid: ride.earned.thanks, before }; };
  const soon = given(0.4), later = given(3.5), late = given(ACTS.gift + 1);
  assert.ok(soon.paid > later.paid && later.paid > 0); assert.equal(late.paid, 0); assert.equal(soon.ride.act, null);
  assert.deepEqual(soon.ride.events.filter((e) => e.type === "thanks" || e.type === "scream").map((e) => e.type), ["thanks"]);
  const missed = quiet(5); missed.s = 120; missed.acts = [{ s: 100, what: "gift" }]; let drop = 0;
  for (let i = 0; i < 6 / STEP; i++) { const was = missed.viewers; step(missed, none); drop = Math.max(drop, was - missed.viewers); } assert.ok(drop > 3);
});

test("a scream pays after a cheeky line, wears out, wobbles, and scares the goat away for good", () => {
  const ride = quiet(6); ride.interest = 1; ride.v = 5; ride.cheek = VOICE.cheek; const still = structuredClone(ride);
  step(ride, { ...none, voice: true }); step(still, none); const first = ride.earned.scream; assert.ok(first > 3 && Math.abs(ride.leanTo - still.leanTo) > 0.5);
  for (let i = 0; i < 0.6 / STEP; i++) step(ride, none); step(ride, { ...none, voice: true }); assert.ok(ride.earned.scream - first < first / 4);
  const road = quiet(6); road.v = 4; road.things = [{ kind: "goat", s: 7, x: bend(7) + 0.2, fresh: 1, seen: 0, passed: false }]; step(road, { ...none, voice: true });
  const hands = metronome(6); while (!road.things[0].passed && time(road) < 20) step(road, hands());
  assert.equal(road.falls.length, 0); assert.ok(Math.abs(road.things[0].x - bend(7)) > 2.5);
});

test("a voice without pictures keeps nobody", () => {
  const paid = (interest) => { const ride = quiet(7); ride.interest = interest; ride.cheek = 1; step(ride, { ...none, voice: true }); return ride.earned.scream; };
  assert.equal(paid(0), 0); assert.ok(paid(1) > 3);
});

test("dares: filmed long enough, no pushing downhill, through the puddle", () => {
  const film = quiet(8); film.s = 120; film.x = bend(120); film.things = [{ kind: "goat", s: 126, x: film.x, fresh: 1, seen: 0, passed: false }]; film.acts = [{ s: 100, what: "film", thing: film.things[0] }];
  for (let i = 0; i < 5 / STEP && !film.earned.dare; i++) step(film, { ...none, yaw: -Math.atan(bendTo(120)), pitch: -0.2 }); assert.ok(film.earned.dare > 0);
  const coast = (push) => { const ride = quiet(8); ride.s = 394; ride.x = bend(394); ride.v = 6; ride.interest = 1; ride.acts = [{ s: 390, what: "coast" }]; const seen = []; for (let i = 0; i < 4.5 / STEP; i++) { step(ride, { ...none, pushes: push && i === 240 ? [1] : [] }); seen.push(...ride.events.splice(0).filter((e) => e.type === "act over")); } return seen[0].done; };
  assert.equal(coast(false), true); assert.equal(coast(true), false);
});

test("the goat on the bags: films behind you, leaves at a scream, and falls off with you", () => {
  const ride = quiet(9); ride.s = 120; ride.x = bend(120); ride.v = 5; ride.things = [{ kind: "goat", s: 130, x: ride.x + 2, fresh: 1, seen: 0, passed: false }]; ride.acts = [{ s: 100, what: "rider", thing: ride.things[0] }];
  const hands = metronome(9); while (!ride.rider && time(ride) < 20) step(ride, hands()); assert.ok(ride.rider && !ride.crash); assert.equal(ride.act.what, "rider");
  const good = Math.max(...[2.2, 2.4, 2.6, -2.6, 0].map((yaw) => inFrame(phone({ ...ride, yaw, pitch: 0 }), thingPoint(riderThing(ride)), 0.4).good)); assert.ok(good > 0.4, `${good}`);
  const thrown = structuredClone(ride); step(ride, { ...none, voice: true }); assert.equal(ride.rider, null); assert.equal(ride.act, null);
  thrown.lean = 2; thrown.safe = 0; step(thrown, none); assert.ok(thrown.crash && !thrown.rider);
});

test("rain sits on the lens, and a phone that moves throws it off", () => {
  const dry = (shake) => { const ride = quiet(10); ride.wet = 4; let steps = 0; while (ride.wet > 0) { step(ride, { ...none, yaw: shake ? 0.8 * Math.sign(Math.sin(steps / 12)) : 0 }); steps++; } return steps; };
  assert.ok(dry(true) < 0.4 * dry(false));
});

test("the score is the best moment, and on arrival those who still watch", () => {
  assert.equal(score({ most: 210.4, viewers: 50, over: "cracked" }), 210); assert.equal(score({ most: 210.4, viewers: 50.2, over: "arrived" }), 261);
});

test("two pushes on one side make a curve to that side", () => {
  for (const side of [-1, 1]) {
    const [ride, idle] = [0, 0].map(() => Object.assign(quiet(4), { v: 5, wind: 0 })); // the same road and wind, once without a push
    for (let i = 0; i < 150; i++) { step(ride, { ...none, pushes: i === 0 || i === 40 ? [side] : [] }); step(idle, none); }
    assert.ok(side * (ride.x - idle.x) > 0.6 && !ride.crash, `${side}: ${ride.x - idle.x}`);
  }
});

test("somebody right in front of the phone hides what is behind them, and from the safe road nobody films the band", () => {
  const ride = newRide(12), put = (kind, ahead, aside) => ({ kind, s: ride.s + ahead, x: ride.x + aside, fresh: 1 }); ride.s = 300; ride.x = bend(300); ride.v = 5; const far = put("fan", 12, 0.6), to = aimAt(ride, thingPoint(far)); ride.yaw = to.yaw; ride.pitch = to.pitch;
  const good = (...others) => { ride.things = [far, ...others]; return look(ride, far, phone(ride)).good; }, alone = good(); assert.ok(alone > 0);
  assert.equal(good(put("fan", 0.9, -0.4)), 0); assert.equal(good(put("fan", 4, -1.5)), alone, "one a few metres away only what is straight behind"); assert.equal(good(put("fan", 6, 0.3)), 0);
  const s = (FORKS[2].from + FORKS[2].to) / 2, band = { kind: "band", road: 2, s: s + 18, x: second(s + 18) - 4.3, fresh: 1 }; ride.things = [band]; ride.fork = 2;
  for (const [way, x, seen] of [[2, second(s), true], [1, bend(s), false]]) { Object.assign(ride, { s, x, way }); Object.assign(ride, aimAt(ride, thingPoint(band))); assert.equal(look(ride, band, phone(ride)).good > 0, seen, `way ${way}`); }
});

test("only what is in the picture counts, near and in the middle more, and nothing without signal or battery", () => {
  const ride = newRide(5), goat = { kind: "goat", s: 5, x: ride.x, fresh: 1 }; ride.s = 0;
  const seen = (yaw, s = 5) => { ride.yaw = yaw; return inFrame(phone(ride), thingPoint({ ...goat, s }), 0.55).good; };
  const straight = -Math.atan(bendTo(0)); // the phone is held along the road, the goat stands straight ahead
  assert.ok(seen(straight) > 0.25); assert.ok(seen(straight) > seen(straight + 0.4)); assert.equal(seen(straight + 1.2), 0); assert.equal(seen(straight + Math.PI), 0);
  assert.ok(seen(straight, 5) > seen(straight, 9)); assert.equal(seen(straight, 60), 0, "behind the edge of the world");
  ride.battery = 0; assert.equal(isLive(ride), false); ride.battery = 2; assert.equal(isLive(ride), true); ride.s = 447; assert.equal(isLive(ride), false);
});

test("F1 what stands behind the hedge or behind something else is not seen", () => {
  const ride = quiet(4); ride.s = 120; ride.x = bend(120); const at = (kind, ahead, x, more = {}) => ({ kind, s: 120 + ahead, x: bend(120 + ahead) + x, ...more }), aimed = (thing) => { const d = Math.atan2(thing.x - ride.x, thing.s - ride.s); return look(ride, thing, phone({ ...ride, yaw: d - Math.atan(bendTo(120)), pitch: (thing.high ?? 0) / 60 })).good; };
  assert.equal(aimed(at("rocket", 30, 26, { high: 0 })), 0); assert.ok(aimed(at("rocket", 30, 26, { high: 16 })) > 0.1);
  const puddle = at("puddle", 9, 0), sheep = at("sheep", 4, 0); assert.ok(aimed(puddle) > 0); ride.things = [sheep, puddle]; assert.equal(aimed(puddle), 0); assert.ok(aimed(sheep) > 0.1);
});

test("a goat that is filmed wears out, and the next goat is worth less", () => {
  const ride = newRide(6); ride.things = [{ kind: "goat", s: 4, x: bend(4) + 0.5, fresh: 1, seen: 0, passed: false }];
  const before = ride.fresh.goat, goat = ride.things[0];
  for (let i = 0; i < 900; i++) step(ride, { ...none, yaw: 0, pitch: -0.2 });
  assert.ok(goat.fresh < 0.5 && ride.fresh.goat < before);
});

test("a fan who has been filmed steps aside, and one who has not stands in the way", () => {
  const run = (yaw) => { const ride = newRide(8); ride.things = [{ kind: "fan", s: 14, x: bend(14) + 0.8, fresh: 1, seen: 0, passed: false }]; ride.v = 3;
    const hands = metronome(8); while (!ride.over && !ride.things[0].passed && time(ride) < 20) step(ride, { ...hands(), yaw }); return ride; };
  assert.equal(run(0).things[0].happy, true); assert.ok(!run(AIM.yaw).things[0].happy);
});

test("K1 whoever rides like the owner gets round in 210 to 250 of 300, on both ways", (t) => {
  for (const kind of ["hand", "hand left"]) {
    const rides = played[kind], best = rides.map((ride) => ride.score).sort((a, b) => a - b)[RIDES >> 1], arrived = count(rides, "arrived");
    t.diagnostic(`${kind}: ${arrived} of ${RIDES} arrive, ${falls(rides).toFixed(2)} falls a ride, middle score ${best}`); assert.ok(arrived >= 210 && arrived <= 250, `${kind}: ${arrived}`);
  }
});

test("K2 with twelve new streams a rider like the owner gets round on nearly every road, and fewer than 90 of 300 that never film", (t) => {
  const hand = played["hand again"], never = ["road", "loud", "lost"].map((kind) => [kind, count(played[`${kind} again`], "arrived")]), most = Math.max(...hand.filter((ride) => ride.over === "arrived").map((ride) => ride.again));
  t.diagnostic(`hand: ${count(hand, "arrived")} of ${RIDES}, ${hand.filter((ride) => ride.again === 0).length} at the first try, ${hand.filter((ride) => ride.over === "arrived" && ride.again > 3).length} after more than three new streams, ${most} at most; never films: ${never.map(([kind, n]) => `${kind} ${n}`).join(", ")} of ${RIDES}`);
  assert.ok(count(hand, "arrived") >= 0.98 * RIDES); for (const [kind, n] of never) assert.ok(n < 90, `${kind}: ${n}`);
});

test("K4 a new stream starts at the last flag, with enough to go on, on the same road, and dying brings nothing", () => {
  for (const [n, flag] of FLAGS.entries()) for (const way of [1, 2]) {
    const ride = Object.assign(newRide(30 + n), { s: flag - 1, v: 5, flag: n, viewers: 40, battery: 0.1, cracks: 5, rescued: 1, act: null, acts: [] }); ride.things = ride.things.filter((o) => o.s > flag + 9); ride.x = bend(ride.s); while (ride.flag === n) step(ride, none);
    assert.deepEqual(ride.events.filter((e) => e.type === "flag"), [{ type: "flag", n: n + 1 }]); assert.ok(ride.saved.s >= flag && ride.saved.s < flag + 0.2 && ride.saved.saved === null);
    const things = JSON.stringify(ride.saved.things), kept = JSON.stringify(ride.saved); ride.most = 321; ride.falls.push({ cause: "hole", s: flag + 3, t: 1 }); ride.way = ride.took = way; ride.things.length = 0; ride.over = "bored";
    const next = goOn(ride); assert.equal(JSON.stringify(ride.saved), kept, "the copy was used up"); assert.equal(JSON.stringify(next.things), things); assert.equal(next.seed, ride.seed); assert.equal(next.over, null); assert.deepEqual([next.way, next.took, next.fork], [0, 0, FORKS.filter((fork) => fork.to < flag).length]); // the other way can be chosen again
    assert.ok(next.viewers >= 100 && next.battery >= 1 && isLive(next) && next.cracks <= 4 && next.s === ride.saved.s && next.most === 321 && next.falls.length === ride.falls.length && next.again === 1);
    const last = goOn(Object.assign(next, { over: "cracked" })); assert.equal(last.again, 2); assert.ok(last.viewers <= 100.01, "dying brought viewers");
    const twin = goOn(ride), a = metronome(3), b = metronome(3), one = goOn(ride); for (let i = 0; i < 900; i++) { step(one, a()); step(twin, b()); } assert.equal(state(one), state(twin), "the same hands, the same ride");
  }
  for (const hole of Object.values(Array.from({ length: 200 }, (_, seed) => newRide(seed + 1).things.filter((o) => o.kind === "hole")).flat())) assert.ok(FLAGS.every((flag) => hole.s < flag || hole.s >= flag + 15), `a hole at ${hole.s}`);
  const fell = Object.assign(quiet(5), { s: FLAGS[1] - 1, x: bend(FLAGS[1] - 1), flag: 1, lean: 2, v: 5, rescued: 1 }); do step(fell, none); while (fell.crash || fell.tape === null); fell.s = FLAGS[1] + 1; step(fell, none); assert.equal(fell.flag, 1, "no copy while something is broken");
});

test("K5 the phone films the tape by itself, wherever the hand points", (t) => {
  let least = Infinity, most = 0;
  for (const yaw of [-AIM.yaw, -1, 0, 1, AIM.yaw]) for (const pitch of [-AIM.down, 0, AIM.up]) for (const side of [-1, 1]) {
    const ride = Object.assign(quiet(5), { s: 120, x: bend(120) + side, lean: 2 * side, v: 5, rescued: 1 }), aim = { pushes: [], yaw, pitch }; do step(ride, aim); while (ride.crash); assert.ok(ride.tape);
    for (let i = 0; i < 400 && ride.tape; i++) step(ride, { ...aim, pushes: i % 32 === 31 ? [i % 64 > 32 ? 1 : -1] : [] }); assert.equal(ride.tape, null); least = Math.min(least, ride.filmed.tape); most = Math.max(most, ride.filmed.tape);
    for (let i = 0; i < 1 / STEP; i++) step(ride, aim); assert.ok(Math.abs(ride.yaw - yaw) < 1e-6 && Math.abs(ride.pitch - pitch) < 1e-6, "the phone stays where the hand does not point");
  }
  t.diagnostic(`a whole repair brings ${least.toFixed(0)} to ${most.toFixed(0)} viewers`); assert.ok(least >= 60);
});

test("G3 the choice is real: the safe way arrives, the dangerous one costs falls and pays more", (t) => {
  const all = [...played.both, ...played.danger], ways = [1, 2].map((way) => all.filter((ride) => ride.ways.every((w) => w === way))), share = (rides) => rides.filter((ride) => ride.over === "arrived").length / rides.length;
  const middleOf = (rides) => rides.filter((ride) => ride.over === "arrived").map((ride) => ride.score).sort((a, b) => a - b).at(rides.filter((ride) => ride.over === "arrived").length >> 1), [safe, danger] = ways;
  t.diagnostic(`safe: ${safe.length} rides, ${Math.round(300 * share(safe))} of 300 arrive, middle score ${middleOf(safe)}; dangerous: ${danger.length} rides, ${Math.round(300 * share(danger))} of 300 arrive, middle score ${middleOf(danger)}; a yeti in ${danger.filter((ride) => ride.happened.some((act) => act.what === "yeti")).length} of them`);
  assert.ok(safe.length > 200 && danger.length > 200); assert.ok(share(safe) >= 0.9); assert.ok(share(danger) >= 200 / 300, `${share(danger)}`); assert.ok(middleOf(danger) > middleOf(safe)); // that it fails there in every fifth ride is asked no more (D-046)
  assert.ok(falls(played["hand left"]) > 1.15 * falls(played.hand), "the dangerous way is none");
  assert.ok(Object.values(played).flat().every((ride) => ride.ways[1] === 2 || ride.happened.every((act) => act.what !== "yeti")), "a yeti on the safe way");
});

test("L3 on each crossing the dangerous way costs more falls and brings more viewers", (t) => {
  const mean = (list, key) => list.reduce((sum, o) => sum + o[key], 0) / list.length;
  FORKS.forEach(({ name }, n) => { for (const [right, left] of [["both", "danger"], ["hand", "hand left"]]) {
    const [safe, danger] = [[right, 1], [left, 2]].map(([kind, way]) => played[kind].map((ride) => ride.forks[n]).filter((o) => o?.done && o.way === way)), tell = (list) => `${list.length} rides, ${mean(list, "falls").toFixed(2)} falls, ${mean(list, "brought").toFixed(0)} viewers, ${mean(list.filter((o) => !o.falls), "seconds").toFixed(1)} s without a fall`;
    t.diagnostic(`${name}, ${right}: safe ${tell(safe)}; dangerous ${tell(danger)}`); assert.ok(safe.length > 150 && danger.length > 150); assert.ok(mean(danger, "falls") > mean(safe, "falls")); assert.ok(mean(danger, "brought") > mean(safe, "brought"), name);
  } });
});

test("L2 the card of a crossing comes four seconds before the road parts, and only a fall covers it", (t) => {
  const all = Object.values(played).flat().flatMap((ride) => ride.forks).filter((o) => o?.shown !== undefined), over = {}; for (const o of all) for (const [what, s] of Object.entries(o.over)) if (s > 2 * STEP) over[what] = Math.max(over[what] ?? 0, s);
  t.diagnostic(`${all.length} crossings: at least ${Math.min(...all.map((o) => o.ahead)).toFixed(1)} s before, stands at least ${Math.min(...all.map((o) => o.shown)).toFixed(1)} s; instead of it, at most: ${Object.entries(over).map(([what, s]) => `${what} ${s.toFixed(1)} s`).join(", ")}`);
  assert.ok(all.length > 3000 && all.every((o) => o.ahead >= 4 && o.shown >= 3)); assert.ok(Object.keys(over).every((what) => ["tape", "phone", "mended"].includes(what)), Object.keys(over).join());
  // The ride on which it was noticed (D-053): a puddle dare still runs when the sign comes, and its "too late" stood where the crossing had been announced.
  const puddle = { kind: "puddle", s: 190, x: bend(190) - 3, fresh: 1, seen: 0, passed: false }, ride = Object.assign(newRide(5), { s: 148, x: bend(148), v: 5, viewers: 300, things: [puddle], acts: [], act: { what: "puddle", at: 1, thing: puddle } }), even = metronome(5), cards = makeCards(), seen = []; let asked = null;
  while (!ride.took && time(ride) < 30 && !ride.over) { step(ride, even()); ride.viewers = 300; for (const event of ride.events.splice(0)) { cards.hear(event, ride, time(ride)); if (event.type === "fork") asked = time(ride); if (event.type === "act over") assert.equal(event.off, true, "called off, not failed"); } if (asked !== null && !ride.crash && !ride.took) seen.push(cards.see(ride, time(ride))?.what); }
  assert.ok(asked !== null && seen.length * STEP >= 7 && seen.every((what) => what === "fork"), [...new Set(seen)].join());
});

test("L4 on the narrow path no truck hits anybody, in the lane it is the ditch, and nobody is run over", (t) => {
  let passed = 0, ditch = 0; const shape = (ride, o) => Math.abs(o.s - ride.s) < TRUCK.long / 2 && Math.abs(o.x - ride.x) < TRUCK.wide;
  for (let seed = 1; seed <= RIDES; seed++) for (const lane of [false, true]) {
    const ride = Object.assign(newRide(seed), { s: TRUCKS.from - 30, x: bend(TRUCKS.from - 30), v: 5, viewers: 400, rescued: 1, acts: [], things: [] }), even = metronome(seed), wobbles = (s) => TRUCK.half * Math.sin(s * (0.2 + 0.01 * (seed % 40)) + seed), seen = new Set(); let fell = null;
    while (ride.s < TRUCKS.to && !ride.over && time(ride) < 60) {
      if (!ride.crash && !ride.tape) { ride.x = ride.s < TRUCKS.from ? ride.x : lane && ride.s > TRUCKS.parted.from + 14 ? laneOf(ride.s) : pathOf(ride.s) + (ride.s > TRUCKS.parted.from + 12 && ride.s < TRUCKS.parted.to - 4 ? wobbles(ride.s) : 0); ride.lean = ride.leanTo = 0; ride.v = Math.min(ride.v, 7); ride.viewers = 400; }
      step(ride, ride.tape ? { ...none, pushes: ride.steps % 32 ? [] : [ride.steps % 64 ? 1 : -1] } : even()); for (const e of ride.events.splice(0)) if (e.type === "fall") fell = e.cause;
      for (const o of ride.things) if (o.kind === "truck") { if (o.s > ride.s && !o.gone) seen.add(o); if (ride.crash?.at > 0.5 || ride.tape) assert.ok(!shape(ride, o), `run over, seed ${seed}`); }
      if (lane && fell && !ride.crash && !ride.tape) break;
    }
    if (lane) { assert.equal(fell, "truck", `seed ${seed}`); ditch += 1; } else { assert.equal(fell, null, `seed ${seed}: ${fell} at ${ride.s}`); passed += seen.size; }
  }
  t.diagnostic(`${passed} trucks went past ${RIDES} riders on the path; ${ditch} of ${RIDES} in the lane land in the ditch`); assert.ok(passed > 2 * RIDES);
});

test("N3 the aim is held for two seconds on each side, and no lesson stands over the sign of a crossing, however slowly somebody learns", (t) => {
  const told = [];
  for (const [who, delay] of [["swings", 0], ["aims", 1], ["aims", 5], ["aims", 8], ["aims", 12], ["aims", 20]]) { // seconds until a card is understood; who swings turns the phone about and hopes
    const ends = []; let signs = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const ride = newRide(seed, false, Object.keys(LEVELS)[seed % 3]), rides = person(ride, seed, "road"), cards = makeCards(), shown = { "-1": 0, 1: 0 }, done = [], where = `${who} ${delay} s, seed ${seed}`; let signed = false;
      while (ride.lessons.length && !ride.over && time(ride) < 300) {
        const now = ride.lesson, ready = now && now.age > delay, goat = guide(ride), hands = { ...rides(), yaw: who === "swings" ? 1.3 * Math.sin(4 * time(ride)) : 0, pitch: 0, brake: false, voice: false }, was = ride.viewers;
        if (ready && goat && who === "aims") Object.assign(hands, aimAt(ride, thingPoint(goat))); if (ready && now.what === "brake") Object.assign(hands, { brake: true, pushes: [] }); if (ready && ["thanks", "scream"].includes(now.what)) hands.voice = ride.steps % 60 === 0;
        if (ride.s > TRUCKS.from) { ride.viewers = Math.max(ride.viewers, 200); ride.cracks = 0; } step(ride, hands); if (ride.s < TRUCKS.from) assert.ok(ride.viewers >= was, `${where}: somebody left at ${ride.s.toFixed(0)} m`);
        if (goat && guide(ride) && inFrame(phone(ride), thingPoint(goat), 0.55).good > 0) shown[Math.sign(goat.x - ride.x)] += STEP;
        for (const event of ride.events.splice(0)) { cards.hear(event, ride, time(ride)); if (event.type === "learnt") { done.push(event.what); if (event.what === "aim") assert.ok(shown[-1] > 1.99 && shown[1] > 1.99, `${where}: held for ${shown[-1].toFixed(2)} and ${shown[1].toFixed(2)} s`); } }
        if (ride.asked && !ride.took) { signed = true; const card = cards.see(ride, time(ride))?.what; assert.ok(["fork", "tape", "phone", "mended"].includes(card), `${where}: ${card} over the sign at ${ride.s.toFixed(0)} m`); }
      }
      if (delay <= 12) assert.deepEqual(done, LESSONS, `${where}: at ${ride.s.toFixed(0)} m, ${ride.over}`); ends.push(Math.round(ride.s)); signs += signed ? 1 : 0;
    }
    told.push(`${who} after ${delay} s: ${delay > 12 ? "stopped learning" : "learnt everything"} at ${Math.min(...ends)} to ${Math.max(...ends)} m, ${signs} of 12 met a sign before`);
  }
  for (const line of told) t.diagnostic(line);
});

test("N3 learning once more brings no more viewers", (t) => {
  const mean = (taught) => { let sum = 0; for (let seed = 1; seed <= 80; seed++) { const ride = newRide(seed, taught, "normal"), hands = person(ride, seed, "both"); while (!ride.over && ride.s < TRUCKS.from) { step(ride, hands()); ride.events.length = 0; } sum += ride.viewers / 80; } return sum; };
  const knows = mean(true), learns = mean(false); t.diagnostic(`80 rides on normal, viewers before the first crossing: ${knows.toFixed(0)} for who knows it, ${learns.toFixed(0)} for who is taught`); assert.ok(learns < 1.06 * knows && learns > 0.8 * knows);
});

test("N7 a goat shakes once when it has crossed the road, and otherwise no goat and no sheep turns round more than once within a second, on a screen of any speed", (t) => {
  const screens = [60, 90, 100, 144, 165, 240, "a busy 165"], most = Object.fromEntries(screens.map((hz) => [hz, 0])), lasts = (hz, n) => (hz > 0 ? 1 / hz : n % 4 ? 1 / 165 : 1 / 40), shaken = []; let seconds = 0, turns = 0, across = 0, round = 0;
  for (let n = 0; n < 48; n++) {
    const ride = newRide(n + 1, n % 2 > 0, "normal"), hands = person(ride, n + 1, n % 4 < 2 ? "both" : "hand"), seen = new Map(), sides = new Set();
    while (!ride.over && time(ride) < 100) {
      step(ride, hands()); ride.events.length = 0; if (ride.lesson?.what === "aim") sides.add(Math.sign(ride.things[0].x - ride.x));
      for (const o of ride.things) {
        if (!["goat", "sheep"].includes(o.kind) || o.gone || o.on || o.s < ride.s - 2 || o.s > ride.s + 20) continue; seconds += STEP;
        const rest = rests(o, ride), it = seen.get(o) ?? { on: screens.map((hz) => ({ hz, owed: 0, pictures: 0, walk: gait(rest), low: rest, high: rest, at: [], shakes: 0, way: 0, going: -9 })) }; seen.set(o, it);
        for (const on of it.on) {
          on.owed += STEP; while (on.owed >= lasts(on.hz, on.pictures)) { const long = lasts(on.hz, on.pictures); on.owed -= long; on.pictures += 1; on.walk.tell(o, long, rest); }
          const { turn } = on.walk; on.low = Math.min(on.low, turn); on.high = Math.max(on.high, turn); const way = turn - on.low > 1 ? 1 : on.high - turn > 1 ? -1 : 0; if (!way) continue;
          on.low = on.high = turn; const now = time(ride), more = way !== on.way || now - on.going > 0.5; on.way = way; on.going = now; if (!more) continue; // a long way round counts once, there and back counts twice
          if (on.walk.shaking()) { on.shakes += 1; continue; } on.at = [...on.at.filter((then) => now - then < 1), now]; most[on.hz] = Math.max(most[on.hz], on.at.length); turns += 1 / screens.length;
        }
      }
    }
    for (const [o, it] of seen) if (o.there) { across += 1; for (const on of it.on) if (on.walk.shook > 1.2) shaken.push(on.shakes); } round += sides.size > 1;
  }
  t.diagnostic(`${seconds.toFixed(0)} s of goats and sheep at ${screens.join(", ")} pictures a second: turns round ${(turns / seconds).toFixed(2)} times a second, within one at most ${screens.map((hz) => most[hz]).join(", ")}; ${across} crossed the road and shook ${Math.min(...shaken)} to ${Math.max(...shaken)} times; ${round} of 24 ran round the rider`);
  for (const hz of screens) assert.ok(most[hz] <= 1, `${hz}: ${most[hz]} times round within a second`); assert.ok(across > 5 && shaken.length > 20 && Math.min(...shaken) >= 2 && Math.max(...shaken) <= 3); assert.equal(round, 24);
});

test("N8 from one end of the tunnel to the other, and wherever no signal comes through, nobody hears or sees the rider", (t) => {
  for (const kind of ["hand", "hand normal", "hand hard", "both hard", "wild", "danger"]) {
    const sum = {}; for (const { unseen } of played[kind]) for (const k in unseen) sum[k] = (sum[k] ?? 0) + unseen[k];
    t.diagnostic(`${kind}: ${sum.seconds.toFixed(0)} s without a signal in ${RIDES} rides, ${sum.falls} falls and ${sum.mends} repairs there; heard for ${sum.heard.toFixed(1)} s, brought ${sum.brought.toFixed(2)} viewers, ${sum.answered} answers, ${sum.lost} steps in which something ran out`);
    assert.ok(sum.seconds > 300 && sum.falls > 0, kind); assert.equal(sum.heard, 0); assert.equal(sum.answered, 0); assert.ok(sum.brought < 1 && sum.lost < 10, kind); // the dish may find its satellite and lose it again within one step
  }
});

test("N8 without a signal nobody is answered, and what the chat waits for is still there afterwards", () => {
  const dark = () => { const ride = quiet(3); ride.s = (TUNNEL.from + TUNNEL.to) / 2; ride.x = middle(ride, ride.s); ride.v = 4; ride.interest = 1; assert.equal(hears(ride), false); return ride; }, leaves = (ride) => { ride.s = TUNNEL.to + 6; ride.x = middle(ride, ride.s); step(ride, none); assert.equal(hears(ride), true); ride.events.length = 0; };
  const run = (ride, hands, seconds) => { const all = []; for (let i = 0; i < seconds / STEP; i++) { ride.s = (TUNNEL.from + TUNNEL.to) / 2; ride.x = middle(ride, ride.s); ride.lean = ride.leanTo = 0; step(ride, { ...none, voice: i === 60, ...hands }); all.push(...ride.events.splice(0)); } return all; };
  const cheeky = dark(); cheeky.cheek = 2; const said = run(cheeky, {}, 5), scream = said.find((e) => e.type === "scream");
  assert.ok(scream && !scream.cheeky, "a scream is only a scream"); assert.equal(cheeky.cheek, 2); assert.equal(cheeky.earned.scream, 0); leaves(cheeky); step(cheeky, { ...none, voice: true }); assert.ok(cheeky.events.find((e) => e.type === "scream").cheeky && cheeky.earned.scream > 0, "answered when they hear it");
  for (const where of ["act", "also"]) {
    const ride = dark(); ride[where] = { what: "gift", at: 1, from: 0 }; const all = run(ride, {}, ACTS.gift + 2);
    assert.ok(!all.some((e) => e.type === "thanks" || e.type === "act over"), `${where}: neither thanked for nor lost`); assert.equal(ride[where].at, 1); assert.equal(asks(ride)?.act, undefined, "and no card asks for it"); leaves(ride); step(ride, { ...none, voice: true }); assert.ok(ride.events.some((e) => e.type === "thanks"));
  }
  for (const what of ["thanks", "scream"]) { const ride = dark(); ride.asked = false; ride.lessons = [what]; ride.lesson = { what, held: 0, age: 0, moved: 0, side: -1 }; run(ride, {}, 3); assert.deepEqual(ride.lessons, [what], "a lesson waits too"); assert.equal(asks(ride), null); }
});

test("K3 a bowl eaten anywhere stops nothing: what is due begins, and the yeti comes", (t) => {
  const there = played.eats.filter((ride) => ride.ways[1] === 2 && ride.s > WILD.parted.from + 30), met = there.filter((ride) => ride.happened.some((act) => act.what === "yeti")), waits = Math.max(...played.eats.map((ride) => ride.waits));
  t.diagnostic(`a yeti in ${met.length} of ${there.length} rides on the dangerous way; what was due waited ${waits.toFixed(0)} m at most; a hut in ${played.eats.filter((ride) => ride.happened.some((act) => act.what === "toilet")).length} of ${RIDES}`);
  assert.ok(there.length > 200); assert.equal(met.length, there.length); assert.ok(waits < 24, "22 m is what an event may be late");
});

test("G6 the dish: upright and with power there is signal, else none; and rocks between the two roads", () => {
  const s0 = (WILD.from + WILD.to) / 2, there = (more) => Object.assign(quiet(4), { s: s0, x: second(s0), fork: 1, way: 2, took: 2, turns: 1, asked: true, v: 5, rescued: 1 }, more), after = (ride, seconds, lean) => { for (let i = 0; i < seconds / STEP; i++) { ride.s = s0; ride.x = second(s0); ride.lean = lean; ride.leanTo = 0; ride.v = 5; ride.viewers = 100; step(ride, none); } return ride; };
  const up = after(there({}), DISH.finds + 0.2, 0); assert.ok(isLive(up) && reach(up) > 0.9); assert.ok(up.battery < 3 - 0.9 * DISH.drain * (DISH.finds + 0.2), "it needs power");
  assert.ok(!isLive(after(up, DISH.loses + 0.1, DISH.upright + 0.1)), "leaning"); assert.ok(isLive(after(up, DISH.finds, -0.1))); const flat = after(there({ battery: 0 }), 2, 0); assert.ok(!isLive(flat) && flat.dish === 0);
  assert.ok(isLive(Object.assign(quiet(4), { s: s0, x: bend(s0), fork: 1, way: 1 })), "the safe way has masts"); for (const n of [0, 2]) { const s = (FORKS[n].from + FORKS[n].to) / 2; assert.ok(isLive(there({ s, x: second(s), fork: n })), "a dish where there are masts"); }
  for (const { from, to, parted } of FORKS) { assert.ok(bend((from + to) / 2) - second((from + to) / 2) > 2 * HEDGE - 1); assert.equal(second(from), bend(from)); assert.ok(!inFork(parted.from - 0.1) && inFork(parted.from + 0.1)); }
  for (const [way, side] of [[1, -1], [2, 1]]) { const ride = there({ way, took: way, turns: way - 1, v: 2 }); for (let i = 0; i < 3 / STEP; i++) { ride.s = s0; ride.v = 2; ride.lean = 0.5 * side; ride.leanTo = 0; ride.viewers = 100; step(ride, none); } assert.ok(Math.abs(ride.x - middle(ride, s0)) <= HEDGE + 0.01 && ride.way === way, "nobody rides through the rocks"); }
  for (const [n, { parted }] of FORKS.entries()) for (const [off, way] of [[-2.5, 2], [1.5, 1]]) { const ride = Object.assign(quiet(4), { s: parted.from - 6, v: 5, fork: n, way: 0, took: 0 }); ride.x = (bend(ride.s) + second(ride.s)) / 2 + off; while (!ride.took && time(ride) < 9) { ride.lean = 0; ride.viewers = 100; step(ride, none); } assert.equal(ride.took, way); }
});

test("G4 three phones with two falls each, dark only for a reason, and one rescue for whoever is nearly lost", (t) => {
  const all = alone, broken = all.filter((ride) => ride.over === "cracked");
  assert.ok(broken.every((ride) => ride.falls.filter((fall) => fall.s >= EASY).length === PHONES.length * CRASH.each)); assert.ok(all.every((ride) => ride.rescued === null || ride.rescued >= EASY)); assert.ok(all.every((ride) => ride.rescues <= 1 && ride.dark === 0));
  const phones = [0, 1, 2].map((n) => played.both.filter((ride) => ride.phone === n).length);
  t.diagnostic(`who does everything ends with phone 1, 2, 3: ${phones.join(", ")}; a rescue in ${played.both.filter((ride) => ride.rescued !== null).length} of ${RIDES}, with eyes on the phone only ${played.phone.filter((ride) => ride.rescued !== null).length}; seconds without power ${(played.both.reduce((sum, ride) => sum + ride.without, 0) / RIDES).toFixed(1)}, banks left ${(played.both.reduce((sum, ride) => sum + ride.battery, 0) / RIDES).toFixed(2)} of ${BATTERY.banks}`);
  const saved = (more) => { const ride = Object.assign(quiet(3), { s: 120, x: bend(120) }, more), types = []; ride.filmed.goat = more.never ? 0 : 99; for (let i = 0; i < 3 / STEP; i++) { step(ride, none); types.push(...ride.events.splice(0).filter((e) => e.type === "rescue").map((e) => e.why)); if (more.again) Object.assign(ride, more); } return { ride, types }; };
  assert.deepEqual(saved({ viewers: 20 }).types, ["viewers"]); assert.deepEqual(saved({ battery: 0.1, again: true }).types, ["power"]); assert.deepEqual(saved({ cracks: 5 }).types, ["phone"]); assert.deepEqual(saved({}).types, []); assert.deepEqual(saved({ viewers: 20, s: 40 }).types, []); assert.deepEqual(saved({ viewers: 20, never: true }).types, [], "who shows nothing has no friends");
  t.diagnostic(`20 viewers before a rescue, ${saved({ viewers: 20 }).ride.viewers.toFixed(0)} three seconds after it`); assert.ok(saved({ viewers: 20 }).ride.viewers > 20 + 0.5 * RESCUE.viewers); assert.ok(saved({ battery: 0.1 }).ride.battery > 1);
  const flat = Object.assign(quiet(3), { s: 120, x: bend(120), battery: 0.0001, rescued: 0 }); step(flat, none); assert.ok(flat.flat && !isLive(flat)); let steps = 0; const even = metronome(3, 0.3); while (flat.flat && steps++ < 9000) { flat.s = 120; flat.x = bend(120); flat.viewers = 100; flat.v = 8; step(flat, even()); } assert.ok(!flat.flat && isLive(flat), "fast riding wakes it");
});

test("G5 a whole repair holds to the end, good enough comes off within 100 m, and nobody falls while they wind", (t) => {
  const all = Object.values(played).flat(), mended = all.flatMap((ride) => ride.repairs), both = played.both.filter((ride) => ride.repairs.length);
  assert.ok(mended.length > 1000 && mended.every((r) => r.whole && r.turns === TAPE.turns)); assert.ok(all.every((ride) => ride.off.length === 0 && ride.slips === 0));
  t.diagnostic(`${mended.length} repairs, ${(both.reduce((sum, ride) => sum + ride.mends, 0) / both.reduce((sum, ride) => sum + ride.repairs.length, 0)).toFixed(1)} s each; filming brings ${(both.reduce((sum, ride) => sum + ride.tape, 0) / both.reduce((sum, ride) => sum + ride.repairs.length, 0)).toFixed(0)} viewers each`);
  const broken = () => { const ride = Object.assign(quiet(5), { s: 120, x: bend(120), lean: 2, v: 5, rescued: 1 }); do step(ride, none); while (ride.crash); assert.ok(ride.tape); ride.events.length = 0; return ride; }, press = (ride, side, more = {}) => { step(ride, { pushes: [side], yaw: 0, pitch: 0, ...more }); for (let i = 0; i < 20; i++) step(ride, none); };
  const same = broken(), at = same.s; for (let i = 0; i < 20; i++) press(same, 1); assert.equal(same.tape.turns, 1, "the same side again winds nothing"); assert.equal(same.s, at, "it rolled away"); for (let i = 0; i < 7; i++) press(same, i % 2 ? 1 : -1); assert.equal(same.tape, null); assert.equal(same.loose, null);
  for (const turns of [0, 3, 7]) {
    const ride = broken(); for (let i = 0; i < turns; i++) press(ride, i % 2 ? 1 : -1); step(ride, { ...none, voice: true }); assert.equal(ride.tape, null, "good enough"); assert.equal(ride.repairs[0].whole, false);
    const from = ride.s, even = metronome(5); let off = null; while (off === null && ride.s < from + 110) { ride.viewers = 100; ride.lean = Math.max(-0.3, Math.min(0.3, ride.lean)); ride.x = bend(ride.s); step(ride, even()); if (ride.events.splice(0).some((e) => e.type === "comes off")) off = ride.s - from; } assert.ok(off > 25 && off < 100, `${turns} turns came off after ${off} m`);
  }
  const thanks = broken(); thanks.act = { what: "gift", at: 0, from: 1 }; step(thanks, { ...none, voice: true }); assert.ok(thanks.tape, "a thank-you is no good enough"); assert.equal(thanks.act, null);
});

test("the last crack ends the stream, and who tramples gets up sooner", () => {
  const down = (pushes) => { const ride = quiet(9); ride.s = 120; ride.x = bend(120); ride.lean = 2; ride.v = 5; step(ride, none); assert.ok(ride.crash); let steps = 0; while (ride.crash) { step(ride, { ...none, pushes: pushes && steps % 15 === 0 ? [steps % 30 ? 1 : -1] : [] }); steps++; } return steps; };
  assert.ok(down(true) < 0.7 * down(false));
  const ride = quiet(9); ride.s = 120; ride.x = bend(120);
  for (let n = 0; n < PHONES.length * CRASH.each; n++) { assert.equal(ride.over, null); assert.equal(phoneOf(ride), n >> 1); ride.tape = null; ride.safe = 0; ride.lean = 2; ride.v = 5; ride.viewers = 100; do step(ride, none); while (ride.crash); }
  assert.equal(ride.over, "cracked");
});

test("the planet: once round comes back to the start, and the hill joins the plain", () => {
  const a = place(0, bend(0), 0), b = place(LENGTH, bend(LENGTH), 0);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6));
  assert.equal(ground(100), 0); assert.ok(ground(380) > 8 && ground(620) > 4); assert.ok(Math.abs(Math.hypot(...a) - PLANET) < 1e-9);
});

/** Rides with one event only, the hands given, until it is over. */
const only = (seed, act, things, hands, more = {}) => { const ride = Object.assign(quiet(seed), { s: 120, v: 5, interest: 1, things, acts: [{ s: 100, ...act }], ...more }); ride.x = bend(ride.s); const seen = [];
  for (let i = 0; i < 40 / STEP && !seen.some((e) => e.type === "act over" && e.what === act.what); i++) { if (!ride.crash) ride.x = bend(ride.s); step(ride, hands(ride, i)); seen.push(...ride.events.splice(0)); } return { ride, seen, done: seen.find((e) => e.type === "act over" && e.what === act.what)?.done, types: seen.map((e) => e.type) }; };
const crossing = () => ({ kind: "crossing", s: 150, x: bend(150), fresh: 1, seen: 0, passed: false, down: 0, blinks: false });
/** Pedals evenly and stands still at s. */
const until = (seed, s, room) => { const even = metronome(seed); return (ride) => { const { pushes } = even(), d = s - ride.s - room, brake = d < (ride.v * ride.v) / (2 * RIDE.brake) + 0.5; return { ...none, pushes: brake ? [] : pushes, brake }; }; };

test("the train: who waits sees it and is paid, who does not hits the barrier and never gets through", () => {
  const thing = crossing(), waits = only(11, { what: "train", thing }, [thing], until(11, 150, 2));
  assert.equal(waits.done, true); assert.equal(waits.ride.falls.length, 0); assert.deepEqual(waits.types.filter((e) => ["barrier", "train"].includes(e)), ["barrier", "train"]); assert.equal(thing.down, 0, "open again");
  const other = crossing(), even = metronome(11), races = only(11, { what: "train", thing: other }, [other], even); let furthest = 0;
  assert.equal(races.ride.falls[0].cause, "barrier"); assert.equal(races.done, false); furthest = races.ride.falls[0].s; assert.ok(furthest <= Math.round(150 - TRAIN.stop));
});

test("eat, then the hut: soup needs a stop, the belly growls later, and who does not stop there pays", () => {
  const soup = () => ({ kind: "soup", s: 144, x: bend(144) + 3.1, fresh: 1, seen: 0, passed: false }), bowl = soup();
  const ate = only(12, { what: "eat", thing: bowl }, [bowl], until(12, 144, 0.3)); assert.equal(ate.done, true); assert.ok(bowl.eaten && ate.ride.belly > 0);
  for (const side of [-1, 1]) { const ride = newRide(3), near = soup(); Object.assign(ride, { s: near.s - 1, x: bend(near.s - 1) + side * ROAD, v: 0, still: 0.5, viewers: 100, things: [near], acts: [], rest: 99 }); for (let i = 0; i < 0.5 / STEP; i++) step(ride, { ...none, pushes: [], brake: true }); assert.ok(near.bites > 0, `nothing to eat at the ${side < 0 ? "far" : "near"} edge of the road`); }
  const past = soup(); assert.equal(only(12, { what: "eat", thing: past }, [past], metronome(12)).done, false);
  const later = (stops) => { const ride = ate.ride, copy = structuredClone(ride), even = metronome(13), types = []; let away = 0;
    for (let i = 0; i < 60 / STEP && !types.includes("over"); i++) { const hut = copy.act?.what === "toilet" ? copy.act.thing : null, d = hut ? hut.s - copy.s : 99, now = even(), brake = stops && d < (copy.v * copy.v) / (2 * RIDE.brake) + 0.5; copy.viewers = 100; if (!copy.crash) copy.x = bend(copy.s);
      step(copy, { ...none, pushes: brake ? [] : now.pushes, brake }); away += copy.away > 0; for (const e of copy.events.splice(0)) if (["away", "cloud"].includes(e.type)) types.push(e.type); else if (e.type === "act over" && e.what === "toilet") types.push("over", e.done); }
    return { types, away: away * STEP }; };
  const stopped = later(true), missed = later(false); assert.deepEqual(stopped.types, ["away", "over", true]); assert.ok(stopped.away >= ACTS.toiletFor - 0.1); assert.deepEqual(missed.types, ["cloud", "over", false]);
});

test("F4 the scooter: filmed it is happy, ignored it waves and rides on, screamed at it goes away; it never pushes and never costs", () => {
  const film = (yaw, voice) => { const even = metronome(14); return only(14, { what: "scooter" }, [], (ride, i) => { const o = ride.act?.thing, d = o ? Math.atan2(o.x - ride.x, o.s - ride.s) : 0; return { ...even(), yaw: yaw ? -Math.atan(bendTo(ride.s)) + d : 0, pitch: -0.1, voice: voice && o && ride.s - o.s < 4 && i % 30 === 0 }; }); };
  assert.equal(film(true, false).done, true); const ignored = film(false, false); assert.equal(ignored.done, false); assert.ok(ignored.types.includes("waves"));
  const loud = film(false, true); assert.equal(loud.done, true); assert.ok(!loud.types.includes("waves"));
  const beside = (scooter) => { const ride = Object.assign(quiet(14), { s: 120, v: 5, viewers: 300, acts: scooter ? [{ s: 100, what: "scooter" }] : [] }), even = metronome(14), all = []; ride.x = bend(120); while (time(ride) < 16 && !ride.over) { step(ride, even()); all.push([ride.lean, ride.viewers]); } return all; };
  const alone = beside(false); beside(true).forEach(([lean, viewers], i) => { assert.ok(lean === alone[i][0], `pushed after ${i} steps`); assert.ok(viewers >= alone[i][1], `fewer viewers after ${i} steps`); });
});

test("sheep walk only when they are announced, and a scream turns them round", () => {
  const flock = () => Array.from({ length: 6 }, (_, i) => ({ kind: "sheep", s: 147, x: bend(147) + 3.3 + i, goes: -1, fresh: 1, seen: 0, passed: false }));
  const alone = flock(), ride = Object.assign(quiet(15), { s: 120, v: 5, things: alone }); ride.x = bend(120); const even = metronome(15); while (!alone[0].passed && time(ride) < 20) step(ride, even()); assert.equal(alone[0].x, bend(147) + 3.3); assert.equal(ride.falls.length, 0);
  const waits = flock(); assert.equal(only(15, { what: "sheep", flock: waits }, waits, until(15, 147, 2.5)).done, true);
  const scared = flock(), beat = metronome(15), loud = only(15, { what: "sheep", flock: scared }, scared, (now) => ({ ...beat(), voice: scared[0].s - now.s < 8 && !scared.some((o) => o.runs) })); assert.ok(loud.types.includes("runs")); assert.equal(loud.ride.falls.length, 0);
});

test("wind pushes to one side, the dares to stand and to go fast ask for exactly that", () => {
  const even = (seed) => metronome(seed);
  assert.equal(only(16, { what: "wind" }, [], even(16)).done, true);
  assert.equal(only(17, { what: "still" }, [], (ride, i) => ({ ...none, brake: i > 60 })).done, true); assert.equal(only(17, { what: "still" }, [], even(17)).done, false);
  assert.equal(only(18, { what: "fast" }, [], even(18), { s: 394, acts: [{ s: 390, what: "fast" }], v: 6 }).done, true); assert.equal(only(18, { what: "fast" }, [], () => ({ ...none, brake: true }), { s: 394, acts: [{ s: 390, what: "fast" }] }).done, false);
});

test("what flies has to be looked for: straight ahead shows neither the UFO nor the rocket", () => {
  for (const what of ["ufo", "rocket"]) { const look = (at) => { const even = metronome(19); return only(19, { what }, [], (ride) => { const o = at && ride.act?.thing; const to = o ? thingPoint(o) : null; return { ...even(), ...(to ? aimAt(ride, to) : { yaw: 0, pitch: 0 }) }; }).done; };
    assert.equal(look(true), true, what); assert.equal(look(false), false, what); }
});
