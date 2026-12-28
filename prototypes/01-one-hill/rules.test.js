
// The bar of P1, A1 to A5 (README). `node --test` plays whole rides without a picture.
import assert from "node:assert/strict";
import { test } from "node:test";
import { metronome, person } from "./bots.js";
import { AIM, bend, bendTo, clock, ground, inFrame, isLive, LENGTH, newRide, phone, place, PLANET, step, thingPoint, time } from "./rules.js";

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const state = (ride) => JSON.stringify({ ...ride, events: [] });
const none = { pushes: [], yaw: 0, pitch: 0 };

function play(seed, eyes) {
  const ride = newRide(seed), hands = person(ride, seed, eyes);
  while (!ride.over) { step(ride, hands()); ride.events.length = 0; assert.ok(time(ride) < 600, "a ride without an end"); }
  return ride;
}
const played = Object.fromEntries(["road", "both", "phone"].map((eyes) => [eyes, SEEDS.map((seed) => play(seed, eyes))]));
const count = (rides, why) => rides.filter((ride) => ride.over === why).length;
const falls = (rides) => rides.reduce((sum, ride) => sum + ride.falls.length, 0) / rides.length;

test("A1 the same seed and the same hands give the same ride at 30, 60 and 144 frames", () => {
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

test("A2 who never films loses the stream before the end, on 20 of 20", (t) => {
  const rides = played.road, last = Math.max(...rides.map((ride) => ride.s));
  t.diagnostic(`arrived ${count(rides, "arrived")} of 20, the longest came ${Math.round(last)} of ${Math.round(LENGTH)} m`);
  assert.equal(count(rides, "arrived"), 0);
});

test("A3 a person who films and steers gets round on 18 of 20", (t) => {
  const rides = played.both, viewers = rides.filter((ride) => ride.over === "arrived").map((ride) => Math.round(ride.viewers));
  t.diagnostic(`arrived ${count(rides, "arrived")} of 20, ${Math.round(rides.reduce((sum, ride) => sum + time(ride), 0) / 20)} s, viewers ${Math.min(...viewers)} to ${Math.max(...viewers)}`);
  assert.ok(count(rides, "arrived") >= 18);
});

test("A4 who only looks at the phone falls at least twice as often", (t) => {
  t.diagnostic(`falls a ride: ${falls(played.phone).toFixed(2)} against ${falls(played.both).toFixed(2)}`);
  assert.ok(falls(played.phone) >= 2 * falls(played.both));
});

test("A5 a rhythm that is off by 15 percent stays upright for a minute on flat road", (t) => {
  let worst = 0, speed = 0;
  for (const seed of SEEDS) {
    const ride = newRide(seed), hands = metronome(seed); ride.things = [];
    for (let i = 0; i < 7200; i++) { ride.s = 20; ride.x = bend(20); ride.viewers = 100; step(ride, hands()); worst = Math.max(worst, Math.abs(ride.lean)); }
    assert.equal(ride.falls.length, 0, `seed ${seed}`); speed += ride.v / 20;
  }
  t.diagnostic(`worst lean ${worst.toFixed(2)} of 0.75, speed ${speed.toFixed(1)} m/s`);
});

test("one side again and again is a fall, and too quick a push is refused", () => {
  const ride = newRide(3); ride.things = []; ride.v = 5;
  for (let i = 0; i < 480 && !ride.crash; i++) step(ride, { ...none, pushes: i % 40 === 0 ? [1] : [] });
  assert.equal(ride.falls[0]?.cause, "balance"); assert.equal(ride.crash.side, 1);
  const quick = newRide(3); step(quick, { ...none, pushes: [1, 1, -1] });
  assert.deepEqual([quick.pushes, quick.refused], [1, 2]);
});

test("two pushes on one side make a curve to that side", () => {
  for (const side of [-1, 1]) {
    const ride = newRide(4); ride.things = []; ride.v = 5; ride.wind = 0;
    for (let i = 0; i < 150; i++) step(ride, { ...none, pushes: i === 0 || i === 40 ? [side] : [] });
    assert.ok(side * (ride.x - bend(0)) > 0.6 && !ride.crash, `${side}: ${ride.x - bend(0)}`);
  }
});

test("only what is in the picture counts, near and in the middle more, and nothing without signal or battery", () => {
  const ride = newRide(5), goat = { kind: "goat", s: 5, x: ride.x, fresh: 1 }; ride.s = 0;
  const seen = (yaw, s = 5) => { ride.yaw = yaw; return inFrame(phone(ride), thingPoint({ ...goat, s }), 0.55).good; };
  const straight = -Math.atan(bendTo(0)); // the phone is held along the road, the goat stands straight ahead
  assert.ok(seen(straight) > 0.25); assert.ok(seen(straight) > seen(straight + 0.4)); assert.equal(seen(straight + 1.2), 0); assert.equal(seen(straight + Math.PI), 0);
  assert.ok(seen(straight, 5) > seen(straight, 9)); assert.equal(seen(straight, 60), 0, "behind the edge of the world");
  ride.battery = 0; assert.equal(isLive(ride), false); ride.battery = 50; assert.equal(isLive(ride), true); ride.s = 278; assert.equal(isLive(ride), false);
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

test("the third crack ends the stream, and who tramples gets up sooner", () => {
  const down = (pushes) => { const ride = newRide(9); ride.things = []; ride.lean = 2; ride.v = 5; step(ride, none); let steps = 0; while (ride.crash) { step(ride, { ...none, pushes: pushes && steps % 15 === 0 ? [steps % 30 ? 1 : -1] : [] }); steps++; } return steps; };
  assert.ok(down(true) < 0.7 * down(false));
  const ride = newRide(9); ride.things = [];
  for (let n = 0; n < 3; n++) { ride.safe = 0; ride.lean = 2; ride.v = 5; ride.viewers = 100; do step(ride, none); while (ride.crash); }
  assert.equal(ride.over, "cracked");
});

test("the planet: once round comes back to the start, and the hill joins the plain", () => {
  const a = place(0, bend(0), 0), b = place(LENGTH, bend(LENGTH), 0);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6));
  assert.equal(ground(100), 0); assert.ok(ground(215) > 8); assert.ok(Math.abs(Math.hypot(...a) - PLANET) < 1e-9);
});

