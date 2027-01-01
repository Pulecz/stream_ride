
// Players without eyes, for the bar (README, C1 to C5) and for the pictures of the page test.
import { aimAt, alongTo, bend, FORKS, guide, hears, lineOf, middle, random, second, RIDE, riderThing, STEP, sunHeight, sunPoint, thingPoint, TRAIN, VALUE } from "./rules.js";

const clamp = (v, low, high) => Math.min(high, Math.max(low, v));

/** Left, right, left, each off by up to `off` of its time. Looks at nothing. */
export function metronome(seed, seconds = 0.33, off = 0.15) {
  const chance = random(seed); let next = 0.2, side = -1, t = 0;
  return () => {
    t += STEP; const pushes = [];
    if (t >= next) { side = -side; pushes.push(side); next = t + seconds * (1 + (chance() * 2 - 1) * off); }
    return { pushes, yaw: 0, pitch: 0 };
  };
}

/** Left, right, left, right, but in a gallop: quickly after the one, late after the other. People do that and do not know it (D-035). */
export function gallop(quick = 0.12, slow = 0.28, first = -1) {
  let next = 0.2, side = -first, t = 0;
  return () => {
    t += STEP; const pushes = [];
    if (t >= next) { side = -side; pushes.push(side); next = t + (side === first ? quick : slow); }
    return { pushes, yaw: 0, pitch: 0 };
  };
}

/** Hammers like the owner did in the log of the first prototype: a push every 0.2 seconds, 41 percent on the same side. */
export function hammer(seed, seconds = 0.2, same = 0.41) {
  const chance = random(seed ^ 0x3c6ef372); let next = 0.2, side = -1, t = 0;
  return () => {
    t += STEP; const pushes = [];
    if (t >= next) { if (chance() >= same) side = -side; pushes.push(side); next = t + seconds * (0.7 + 0.6 * chance()); }
    return { pushes, yaw: 0, pitch: 0 };
  };
}

/** Somebody who does not read: presses, aims and brakes at random, and always a little of everything (G1). */
export function monkey(seed) {
  const chance = random(seed ^ 0x2545f491); let yaw = 0, pitch = 0, brake = 0;
  return () => {
    if (chance() < STEP * 0.8) { yaw = 5 * (chance() - 0.5); pitch = 1.4 * (chance() - 0.5); }
    if (brake > 0) brake -= STEP; else if (chance() < STEP * 0.15) brake = 0.6 * chance();
    return { pushes: chance() < STEP * 3 ? [chance() < 0.5 ? -1 : 1] : [], yaw, pitch, brake: brake > 0, voice: chance() < STEP * 0.3 };
  };
}

/** The same person with a hand like that of a real one: the phone follows late, and points beside what it should show. Made after three rides of the owner (K1). */
function hand(hands, seed) {
  const chance = random(seed ^ 77), quick = 1 - Math.exp(-STEP / HAND.late), any = () => (chance() + chance() - 1) * HAND.beside; let yaw = 0, pitch = 0, a = 0, b = 0, n = 0;
  return () => {
    const now = hands(); if (n++ % (1.5 / STEP) === 0) { a = any(); b = any() / 2; }
    yaw += (now.yaw + a - yaw) * quick; pitch += (now.pitch + b - pitch) * quick; return { ...now, yaw, pitch };
  };
}
const HAND = { late: 0.85, beside: 0.95 }; // seconds, radians

/**
 * A person in outline: sees and feels everything 250 ms late, pushes about three times a second and not evenly, and has one
 * pair of eyes. eyes: "both" looks at the road when something is near and now and then besides; "phone" never looks at the
 * road; "road" never films; "loud" never films either, but uses the voice whenever it pays, eats and stops; "wild" is
 * "both" without a brake; "danger" and "lost" are "both" and "road" on the dangerous way; "calm" is "both" at the pace of the owner in their second ride (3.6 m/s).
 */
export function person(ride, seed, eyes = "both") {
  if (eyes.startsWith("hand")) return hand(person(ride, seed, eyes === "hand" ? "both" : "danger"), seed);
  const dares = eyes === "danger" || eyes === "lost"; if (dares) eyes = eyes === "lost" ? "road" : "both";
  const chance = random(seed ^ 0x5bd1e995), late = Math.round(0.25 / STEP), seen = [];
  const brakes = eyes !== "wild" && eyes !== "road", pace = eyes === "calm" ? 0.42 : 0.335; if (eyes === "wild" || eyes === "calm") eyes = "both";
  const films = eyes === "both" || eyes === "phone", talks = eyes !== "road";
  let speak = 0, heard = null, wipe = 0;
  let t = 0, next = 0.2, last = 1, aim = { yaw: 0, pitch: 0 }, road = 1, plan = 0, target = null, glance = 0;
  const pass = new Map();
  return () => {
    t += STEP;
    seen.push({ s: ride.s, x: ride.x, v: ride.v, lean: ride.lean, leanTo: ride.leanTo });
    const was = seen.length > late ? seen.shift() : seen[0], pushes = [];
    const near = ride.things.filter((o) => o.s > was.s && o.s - was.s < 3 + 3 * was.v && !o.passed && ["goat", "fan", "hole", "puddle"].includes(o.kind));
    const danger = near.some((o) => Math.abs(o.x - was.x) < 1.5 && o.s - was.s < 3 + 2.2 * was.v);
    if (!films) road = 1;
    else if (eyes === "phone") road = 0;
    else if (glance <= 0) { road = road ? 0 : 1; glance = road ? 0.45 + 0.3 * chance() : 0.7 + 0.6 * chance(); }
    glance -= STEP;
    const stops = (was.v * was.v) / (2 * RIDE.brake) + 0.3 * was.v; let brake = false, waits = false;
    if (brakes) {
      const act = ride.act, to = (s, room) => { const d = s - was.s - room; if (d < stops + 0.4) brake = true; if (d < 1.5) waits = true; };
      if (act?.what === "train" && act.closing > 0.25 && !act.leaves && !act.thing.passed) to(act.thing.s, TRAIN.stop + 0.7);
      for (const o of act?.what === "sheep" ? act.flock : []) if (!o.passed && !o.runs && o.s > was.s) { const x = (was.x - o.x) * o.goes, when = x / 1.7; if (x > -1 && when < (o.s - was.s) / Math.max(1, was.v) + 1.2) to(o.s, 1.7); }
      if ((act?.what === "still" && act.at > 0.5) || (ride.lesson?.what === "brake" && ride.lesson.age > 0.5)) brake = waits = true;
      if ((act?.what === "eat" && !act.thing.eaten) || (act?.what === "toilet" && act.at > 0.3)) { if (act.thing.s > was.s - 2) to(act.thing.s, 0.4); }
    }
    if (ride.tape) brake = waits = false; // nothing else to do now
    const eyesOnRoad = road || (eyes === "both" && danger);
    if (eyesOnRoad) { // where to lean to: along the road, round what lies on it
      const far = was.s + 0.9 * was.v; let to = ride.took || !(was.s > FORKS[ride.fork]?.from - 18) ? lineOf(ride, far) : dares ? second(far) - 1.1 : bend(far) + 1.2; // at a crossing: which way, a little after its sign
      const pool = ride.act?.what === "puddle" && ride.act.at > 0.4 && near.find((o) => o.kind === "puddle");
      const first = near.filter((o) => o.kind !== "puddle" && !o.jumps && Math.abs(o.x - lineOf(ride, o.s)) < 2.8).sort((a, b) => a.s - b.s)[0];
      if (first) { // decides once on which side to pass, and keeps to it
        if (!pass.has(first)) pass.set(first, first.walks ? (first.x > middle(ride, first.s) ? 1 : -1) : first.x > lineOf(ride, first.s) + 0.15 * (was.x - lineOf(ride, was.s)) ? -1 : 1); // behind a goat that crosses
        const by = first.x + pass.get(first) * 1.2;
        if (pass.get(first) * (to - by) < 0 || first.s < far) to = pass.get(first) < 0 ? Math.min(to, by) : Math.max(to, by);
      }
      if (pool && !first) to = pool.x;
      plan = clamp(((to - was.x) / Math.max(2.5, 0.9 * was.v) - RIDE.follows * alongTo(ride, was.s)) / 0.9, -0.34, 0.34);
    } else plan *= 1 - 0.5 * STEP;
    if (t >= next && !waits && !brake && !(ride.act?.what === "coast" && ride.act.at > 0.3 && talks && ride.v > 3.2)) {
      const soon = was.lean + 0.42 * was.leanTo, slow = was.v < 3.2;
      let side = soon < plan ? 1 : -1;
      if (Math.abs(soon - plan) < 0.05) side = -last;
      if ((side === last && !slow && chance() < 0.1) || ride.tape) side = -last;
      pushes.push(side); last = side;
      next = t + (ride.crash ? 0.16 : ride.tape ? 0.27 : ride.act?.what === "fast" ? 0.25 : pace) * (1 + (chance() * 2 - 1) * 0.15);
    }
    if (films) {
      if (!target || Math.round(t / STEP) % 30 === 0) {
        const worth = (o) => { const d = o.s - ride.s; return d < -3 || d > 21 || o.gone || o.runs || !(o.kind in VALUE) ? 0 : o.fresh * ride.fresh[o.kind] * (1.4 - Math.abs(d - 5) / 16); };
        let most = -1; for (const o of ride.things) { const w = worth(o); if (w > most) { most = w; target = o; } }
        if (ride.act?.kind && ride.act.at > 0.5) target = ride.act.thing ?? { kind: "sunset" };
        else if (ride.act?.what === "scooter" && ride.s - ride.act.thing.s < 7) target = ride.act.thing;
        else if (ride.act?.train && !ride.act.train.gone) target = ride.act.train;
        else if (ride.rider?.fresh > 0.5) target = { kind: "rider" };
        else if (guide(ride)) target = guide(ride);
        else if (worth(target) < 0.22) target = sunHeight(ride.s) < 0.27 && ride.fresh.sunset > 0.15 ? { kind: "sunset" } : null;
      }

      const want = target ? aimAt(ride, target.kind === "sunset" ? sunPoint(ride) : thingPoint(target.kind === "rider" ? (ride.rider ? riderThing(ride) : { kind: "goat", s: ride.s + 5, x: ride.x }) : target)) : { yaw: 0, pitch: -0.05 };
      const quick = 1 - Math.exp(-STEP / 0.16);
      if (!eyesOnRoad || eyes === "phone") aim = { yaw: aim.yaw + (want.yaw - aim.yaw) * quick, pitch: aim.pitch + (want.pitch - aim.pitch) * quick };
    }
    let voice = false;
    if (talks) { // late by half a second, and never while something is near
      const hear = hears(ride), asks = hear && ride.act?.what === "gift" ? "gift" : hear && ride.cheek > 0 && ride.throat > 0.55 && !danger && !ride.crash && !ride.tape ? "cheek" : ride.rider && ride.rider.fresh < 0.4 ? "rider" : null;
      if (asks !== heard) { heard = asks; speak = 0.45 + 0.35 * chance(); }
      else if (asks && (speak -= STEP) <= 0) { voice = true; speak = 1; }
    }
    if (films && ride.wet > 1.5) wipe += STEP; else wipe = 0; // shakes the drops off
    return { pushes, brake, yaw: aim.yaw + (wipe > 0.5 ? 0.5 * Math.sin(wipe * 14) : 0), pitch: aim.pitch, voice };
  };
}

