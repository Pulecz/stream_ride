
// The rules of one ride (DESIGN 7.1 to 7.4). No drawing, no clock, no Math.random: 120 steps a second, chance from a seed.
// The camera of the phone is computed here too, so that what pays is exactly what the picture shows.

export const STEP = 1 / 120;
export const PLANET = 80; // metres from the middle to the ground
export const LENGTH = 2 * Math.PI * PLANET; // once round
export const ROAD = 2.4; // half the width of the road
export const HEDGE = 6; // this far from the middle of the road stands the hedge

const HILL = { from: 145, to: 285, height: 9 };
const SHADOW = { from: 256, to: 300, fade: 9 }; // no signal behind the hill

export const RIDE = {
  push: 0.62, topSpeed: 9.5, // a push adds this much speed, less and less towards the top speed
  sameSide: 0.6, // the same pedal twice: the crank has to come round first
  sameSideWait: 0.3, anyWait: 0.1, // seconds; a quicker push is refused
  drag: 0.11, slope: 0.3, grass: 0.28,
  kick: 0.52, more: 0.35, // how much a push leans the bicycle to its side, and how much more each further one on that side
  damping: 2.8, fallsBelow: 1.8, fallsBy: 1, rightsBy: 2, rightsMost: 3.6,
  leanTurns: 0.9, // the bicycle goes where it leans
  falls: 0.75, // radians
  walking: 2.7, // slower than this, whatever is in the way only stops you; a foot is on the ground below footDown
  footDown: 1.1,
  load: 0.7, // how much the load on the bicycle sways
};
export const CRASH = { seconds: 2.6, least: 1.5, pushSaves: 0.22, cracks: 3, safe: 1.2 };
export const STREAM = { start: 100, leak: 2.5, leakPer: 0.006, tires: 150, deadAir: 1.6, wearsOut: 3.2, freshAgain: 0.012, again: 0.55 };
export const BATTERY = { start: 75, drain: 0.75, charge: 0.6, chargesAbove: 4 };
export const VALUE = { goat: 66, fan: 34, soup: 70, puddle: 74, sunset: 50 };
const SIZE = { goat: 0.55, fan: 0.85, soup: 0.5, puddle: 0.9 }; // radius, metres
const MIDDLE = { goat: 0.6, fan: 1, soup: 0.95, puddle: 0.05 }; // height of its middle
export const KINDS = Object.keys(VALUE);
export const LENS = { x: 0.62, y: 0.39 }; // half the picture, as the tangent of its angle
export const AIM = { yaw: 2.6, up: 0.75, down: 0.75, speed: 9 };
export const SUN_SIDE = 0.95;

const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const smooth = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (...parts) => [0, 1, 2].map((i) => parts.reduce((sum, [k, v]) => sum + k * v[i], 0));

export function random(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- the planet

export const ground = (s) => (s > HILL.from && s < HILL.to
  ? HILL.height * 0.5 * (1 - Math.cos((2 * Math.PI * (s - HILL.from)) / (HILL.to - HILL.from))) : 0);
export const grade = (s) => (s > HILL.from && s < HILL.to
  ? ((HILL.height * Math.PI) / (HILL.to - HILL.from)) * Math.sin((2 * Math.PI * (s - HILL.from)) / (HILL.to - HILL.from)) : 0);
const TURN = (2 * Math.PI) / LENGTH;
export const bend = (s) => 3.6 * Math.sin(4 * TURN * s) + 1.6 * Math.sin(7 * TURN * s); // the middle of the road
export const bendTo = (s) => TURN * (4 * 3.6 * Math.cos(4 * TURN * s) + 7 * 1.6 * Math.cos(7 * TURN * s));

/** The three directions at a place: ahead along the road circle, to the right, up. */
export function axes(s, x) {
  const a = s / PLANET, b = x / PLANET;
  return {
    ahead: [0, -Math.sin(a), -Math.cos(a)],
    right: [Math.cos(b), -Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a)],
    up: [Math.sin(b), Math.cos(b) * Math.cos(a), -Math.cos(b) * Math.sin(a)],
  };
}
export const place = (s, x, height) => mix([PLANET + ground(s) + height, axes(s, x).up]);

/** The sun goes down while you ride: high at the start, on the edge of the world near the end. */
export const sunHeight = (s) => 1.05 * (1 - s / (0.86 * LENGTH));
export const signal = (s) => 1 - smooth((s - SHADOW.from) / SHADOW.fade) * smooth((SHADOW.to - s) / SHADOW.fade);

// ---- a ride

function things(chance) {
  const side = () => (chance() < 0.5 ? -1 : 1), near = (s, spread = 7) => s + (chance() * 2 - 1) * spread;
  const list = [];
  const add = (kind, s, x, more = {}) => list.push({ kind, s, x: bend(s) + x, fresh: 1, seen: 0, passed: false, ...more });
  add("goat", near(38), side() * 3.1);
  add("fan", near(80), side() * 1.9);
  add("soup", near(116), side() * 3.2);
  add("goat", near(174), side() * 3.1);
  add("soup", near(212), side() * 3.2); // the top of the hill
  add("fan", near(238, 4), side() * 1.9);
  add("puddle", near(318, 4), (chance() - 0.5) * 1.2);
  add("goat", near(348), side() * 3.4, { walks: true });
  add("fan", near(384), side() * 1.9);
  add("soup", near(418), side() * 3.2);
  add("goat", near(458), side() * 3.4, { walks: true });
  for (const s of [60, 134, 268, 334, 402, 440]) add("hole", near(s, 6), (chance() * 2 - 1) * 1.3);
  return list;
}

export function newRide(seed) {
  const chance = random(seed);
  return {
    seed, steps: 0, s: 0, x: bend(0), v: 0, lean: 0, leanTo: 0, sway: 0, swayTo: 0, wind: 0,
    lastSide: 0, run: 0, sinceSide: [9, 9], sincePush: 9,
    yaw: 0, pitch: 0, viewers: STREAM.start, most: STREAM.start, battery: BATTERY.start, cracks: 0, wet: 0, safe: 0,
    crash: null, crashFresh: 1, fresh: { goat: 1, fan: 1, soup: 1, puddle: 1, sunset: 1 }, inPicture: null, gain: 0,
    pushes: 0, refused: 0, falls: [], filmed: { goat: 0, fan: 0, soup: 0, puddle: 0, sunset: 0, crash: 0 },
    things: things(chance), over: null, noise: Math.floor(chance() * 4294967296), events: [],
  };
}

export const time = (ride) => ride.steps * STEP;
export const isLive = (ride) => ride.battery > 0 && signal(ride.s) > 0.2;

/** Where the phone is and where it looks. In a fall it flies and turns over. */
export function phone(ride) {
  const { ahead, right, up } = axes(ride.s, ride.x);
  let yaw = Math.atan(bendTo(ride.s)) + 0.45 * RIDE.leanTurns * ride.lean + ride.yaw, pitch = ride.pitch, roll = 0.5 * ride.lean, high = 1.55;
  if (ride.crash) {
    const t = ride.crash.at / ride.crash.seconds;
    high += 9 * t * (1 - t); yaw += ride.crash.side * 7 * t; pitch = pitch * (1 - t) - 0.55 * Math.sin(Math.PI * t); roll += ride.crash.side * 9 * t * (1 - t);
  }
  const look = mix([Math.cos(pitch) * Math.cos(yaw), ahead], [Math.cos(pitch) * Math.sin(yaw), right], [Math.sin(pitch), up]);
  const flat = mix([Math.cos(yaw), right], [-Math.sin(yaw), ahead]), over = cross(flat, look);
  return {
    eye: place(ride.s, ride.x, high), look,
    right: mix([Math.cos(roll), flat], [-Math.sin(roll), over]), up: mix([Math.cos(roll), over], [Math.sin(roll), flat]),
  };
}

const behindTheWorld = (from, to) => { // does the ground stand between the two?
  const way = mix([1, to], [-1, from]), t = clamp(-dot(from, way) / dot(way, way), 0, 1), near = mix([1, from], [t, way]);
  return t < 0.98 && dot(near, near) < (PLANET - 0.15) ** 2;
};

/** How good this thing is in the picture: 0 not in it, 1 large and in the middle. Also where in the picture it is. */
export function inFrame(camera, point, radius) {
  const to = mix([1, point], [-1, camera.eye]), depth = dot(to, camera.look);
  if (depth < 0.4) return { good: 0, u: 0, w: 0 };
  const u = dot(to, camera.right) / depth / LENS.x, w = dot(to, camera.up) / depth / LENS.y;
  if (Math.abs(u) > 1.05 || Math.abs(w) > 1.05 || behindTheWorld(camera.eye, point)) return { good: 0, u, w };
  const size = radius / (Math.sqrt(dot(to, to)) * LENS.y);
  return { good: size < 0.1 ? 0 : clamp(size / 0.45, 0, 1) ** 1.8 * (1 - 0.85 * clamp(Math.max(u * u, w * w), 0, 1)), u, w };
}
export const sunPoint = (ride) => {
  const { ahead, right, up } = axes(ride.s, ride.x), h = sunHeight(ride.s), c = Math.cos(h);
  return mix([1, place(ride.s, ride.x, 1.5)], [400 * c * Math.cos(SUN_SIDE), ahead], [400 * c * Math.sin(SUN_SIDE), right], [400 * Math.sin(h), up]);
};
export const thingPoint = (thing) => place(thing.s, thing.x, MIDDLE[thing.kind]);
export function look(ride, thing, camera = phone(ride)) {
  if (thing.kind === "sunset") {
    const h = sunHeight(ride.s);
    if (h > 0.27 || h < -0.17) return { good: 0, u: 0, w: 0 };
    const seen = inFrame(camera, sunPoint(ride), 400); // always large enough
    return { ...seen, good: Math.abs(seen.u) < 1 && Math.abs(seen.w) < 1 ? seen.good : 0 };
  }
  return inFrame(camera, thingPoint(thing), SIZE[thing.kind]);
}

function fall(ride, cause) {
  if (ride.crash || ride.safe > 0) return;
  const live = isLive(ride);
  ride.crash = { at: 0, seconds: CRASH.seconds, cause, side: ride.lean < 0 ? -1 : 1, v: ride.v, pays: live ? (28 + 5 * ride.v) * ride.crashFresh : 0 };
  if (live) ride.crashFresh *= 0.6;
  ride.cracks += 1;
  ride.falls.push({ cause, s: Math.round(ride.s), t: Math.round(time(ride) * 10) / 10 });
  ride.events.push({ type: "fall", cause });
}

function push(ride, side) {
  const i = side < 0 ? 0 : 1;
  if (ride.crash) { // whoever tramples gets up sooner
    if (ride.crash.at > 0.3) ride.crash.seconds = Math.max(CRASH.least, ride.crash.seconds - CRASH.pushSaves);
    return;
  }
  if (ride.sincePush < RIDE.anyWait || ride.sinceSide[i] < RIDE.sameSideWait) { ride.refused += 1; return; }
  const same = ride.lastSide === side;
  ride.run = same ? ride.run + 1 : 0;
  ride.v += RIDE.push * (same ? RIDE.sameSide : 1) * Math.max(0, 1 - ride.v / RIDE.topSpeed);
  ride.leanTo += side * RIDE.kick * (1 + RIDE.more * ride.run);
  ride.lastSide = side; ride.sincePush = 0; ride.sinceSide[i] = 0; ride.pushes += 1;
  ride.events.push({ type: "push", side });
}

function gust(ride) { // smooth chance: a new number ten times a second
  if (ride.steps % 12 === 0) {
    ride.noise = (Math.imul(ride.noise, 1664525) + 1013904223) >>> 0;
    ride.wind = 0.8 * ride.wind + 0.2 * ((ride.noise >>> 8) / 8388608 - 1) * 3.2;
  }
  return ride.wind;
}

function roll(ride) {
  const off = Math.abs(ride.x - bend(ride.s)), grass = off > ROAD, r = RIDE;
  ride.v += (-r.drag * ride.v - r.slope * 9.8 * grade(ride.s) - (grass ? r.grass * ride.v : 0)) * STEP;
  ride.v = clamp(ride.v, 0, 14);
  const pull = ride.v < r.fallsBelow ? r.fallsBy * (1 - ride.v / r.fallsBelow) : -Math.min(r.rightsMost, r.rightsBy * (ride.v - r.fallsBelow));
  ride.swayTo += (-9 * ride.sway - 0.7 * ride.swayTo - 1.6 * ride.leanTo) * STEP; // the load follows late
  ride.sway += ride.swayTo * STEP;
  if (ride.v < r.footDown) { ride.lean *= 0.97; ride.leanTo *= 0.9; } // a foot on the ground
  else {
    ride.leanTo += (pull * ride.lean - r.damping * ride.leanTo + r.load * ride.sway + gust(ride) * (grass ? 1.8 : 0.7)) * STEP;
    ride.lean += ride.leanTo * STEP;
  }
  ride.s += ride.v * STEP;
  ride.x += ride.v * Math.sin(r.leanTurns * ride.lean) * STEP;
  if (Math.abs(ride.lean) > r.falls) fall(ride, "balance");
  else if (off > HEDGE) {
    if (ride.v > r.walking) fall(ride, "hedge");
    else ride.x = bend(ride.s) + Math.sign(ride.x - bend(ride.s)) * HEDGE;
  }
}

function meet(ride) {
  for (const thing of ride.things) {
    const ahead = thing.s - ride.s, beside = thing.x - ride.x;
    if (ahead > 0 && ahead < 15) {
      if (thing.walks) thing.x += Math.sign(bend(thing.s) + 3.4 * (thing.way ??= Math.sign(bend(thing.s) - thing.x)) - thing.x) * 1.25 * STEP;
      if (thing.kind === "fan") { // steps in front of you, until the phone has seen them
        const to = thing.happy ? bend(thing.s) + 3.2 * (thing.x < bend(thing.s) ? -1 : 1) : ride.x;
        thing.x += clamp(to - thing.x, -1, 1) * (thing.happy ? 2.6 : 0.75) * STEP;
      }
    }
    if (thing.passed || ahead > 0.35) continue;
    thing.passed = true;
    if ((thing.kind === "goat" && Math.abs(beside) < 0.7) || (thing.kind === "fan" && Math.abs(beside) < 0.65)) {
      if (ride.v > RIDE.walking) fall(ride, thing.kind);
      else { ride.v *= 0.3; ride.events.push({ type: "nudge", kind: thing.kind }); }
    }
    if (thing.kind === "hole" && Math.abs(beside) < 0.45) {
      ride.events.push({ type: "bump" });
      ride.leanTo += (ride.lean < 0 ? -1 : 1) * 0.55 * ride.v; ride.v *= 0.7;
      if (ride.v > 3.3) fall(ride, "hole");
    }
    if (thing.kind === "puddle" && Math.abs(beside) < 1.1) { ride.wet = 5; ride.leanTo += 0.5 * Math.sign(ride.lean || 1); ride.events.push({ type: "splash" }); }
  }
}

function stream(ride) {
  const live = isLive(ride);
  ride.battery = clamp(ride.battery + (Math.max(0, ride.v - BATTERY.chargesAbove) * BATTERY.charge - BATTERY.drain) * STEP, 0, 100);
  if (live !== isLive(ride)) ride.events.push({ type: "dead air" });
  for (const kind of KINDS) ride.fresh[kind] = Math.min(1, ride.fresh[kind] + STREAM.freshAgain * STEP);
  let gain = 0, best = null, bestPays = 0.15;
  if (ride.crash) {
    gain = ride.crash.pays / ride.crash.seconds; ride.filmed.crash += gain * STEP;
    if (gain > 0) best = "crash";
  } else {
    const camera = phone(ride);
    for (const thing of [...ride.things, { kind: "sunset", fresh: 1 }]) {
      if (thing.kind === "hole") continue;
      const { good } = look(ride, thing, camera);
      if (thing.kind === "fan" && good > 0.2 && !thing.happy && (thing.seen += STEP) > 0.55) { thing.happy = true; ride.events.push({ type: "selfie" }); }
      if (!good || !live) continue;
      const pays = VALUE[thing.kind] * good * thing.fresh * ride.fresh[thing.kind] * (ride.wet > 0 ? 0.6 : 1) * signal(ride.s);
      gain += pays; ride.filmed[thing.kind] += pays * STEP;
      thing.fresh = Math.max(0, thing.fresh - (good / STREAM.wearsOut) * STEP);
      ride.fresh[thing.kind] = Math.max(0.1, ride.fresh[thing.kind] - (good / STREAM.wearsOut) * STREAM.again * STEP);
      if (pays > bestPays) { bestPays = pays; best = thing.kind; }
    }
  }
  if (best !== ride.inPicture) { ride.inPicture = best; if (best) ride.events.push({ type: "picture", kind: best }); }
  ride.gain = gain;
  ride.viewers += (gain - (STREAM.leak + STREAM.leakPer * ride.viewers) * (live ? 1 : STREAM.deadAir) * (1 + time(ride) / STREAM.tires)) * STEP;
  ride.most = Math.max(ride.most, ride.viewers);
}

/** One step. hands: { pushes: [-1 left | 1 right, ...], yaw, pitch }, the aim in radians from straight ahead. */
export function step(ride, hands) {
  if (ride.over) return;
  ride.sincePush += STEP; ride.sinceSide[0] += STEP; ride.sinceSide[1] += STEP;
  for (const side of hands.pushes) push(ride, side);
  const turn = AIM.speed * STEP;
  ride.yaw += clamp(clamp(hands.yaw, -AIM.yaw, AIM.yaw) - ride.yaw, -turn, turn);
  ride.pitch += clamp(clamp(hands.pitch, -AIM.down, AIM.up) - ride.pitch, -turn, turn);
  if (ride.crash) {
    ride.crash.at += STEP; ride.s += ride.crash.v * 0.35 * Math.max(0, 1 - ride.crash.at / 1.5) * STEP;
    if (ride.crash.at >= ride.crash.seconds) {
      ride.crash = null; ride.v = 2.2; ride.lean = ride.leanTo = ride.sway = ride.swayTo = 0; ride.safe = CRASH.safe;
      ride.x = bend(ride.s) + clamp(ride.x - bend(ride.s), -1, 1);
      if (ride.cracks >= CRASH.cracks) ride.over = "cracked";
    }
  } else {
    ride.safe = Math.max(0, ride.safe - STEP);
    roll(ride); meet(ride);
  }
  ride.wet = Math.max(0, ride.wet - STEP);
  stream(ride);
  ride.steps += 1;
  if (ride.viewers <= 0) { ride.viewers = 0; ride.over = "bored"; }
  if (ride.s >= LENGTH) ride.over = "arrived";
  if (ride.over) ride.events.push({ type: "over", why: ride.over });
}

/** Runs whole steps for the time that has passed; what is left waits for the next frame. */
export function clock(ride, handsAt) {
  let left = 0;
  return (seconds) => {
    left += Math.min(seconds, 0.1); // a tab that slept does not ride on alone
    while (left >= STEP) { step(ride, handsAt(ride.steps)); left -= STEP; }
    return left / STEP;
  };
}

