
// Players without eyes, for the bar (README, A1 to A5) and for the pictures of the page test.
import { bend, bendTo, LENGTH, look, phone, random, STEP, sunHeight, axes, mix, dot, thingPoint, sunPoint, HEDGE } from "./rules.js";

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

/** The aim that brings a point into the middle of the picture. */
function aimAt(ride, point) {
  const { ahead, right, up } = axes(ride.s, ride.x), to = mix([1, point], [-1, phone(ride).eye]);
  const yaw = Math.atan2(dot(to, right), dot(to, ahead)) - Math.atan(bendTo(ride.s)) - 0.4 * ride.lean;
  return { yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)), pitch: Math.atan2(dot(to, up), Math.hypot(dot(to, right), dot(to, ahead))) };
}

/**
 * A person in outline: sees and feels everything 250 ms late, pushes about three times a second and not evenly, and has one
 * pair of eyes. eyes: "both" looks at the road when something is near and now and then besides; "phone" never looks at the
 * road; "road" never films.
 */
export function person(ride, seed, eyes = "both") {
  const chance = random(seed ^ 0x5bd1e995), late = Math.round(0.25 / STEP), seen = [];
  let t = 0, next = 0.2, last = 1, aim = { yaw: 0, pitch: 0 }, road = 1, plan = 0, target = null, glance = 0;
  const pass = new Map();
  return () => {
    t += STEP;
    seen.push({ s: ride.s, x: ride.x, v: ride.v, lean: ride.lean, leanTo: ride.leanTo });
    const was = seen.length > late ? seen.shift() : seen[0], pushes = [];
    const near = ride.things.filter((o) => !o.passed && o.kind !== "soup" && o.s - was.s > 0 && o.s - was.s < 3 + 3 * was.v);
    const danger = near.some((o) => Math.abs(o.x - was.x) < 1.5 && o.s - was.s < 3 + 2.2 * was.v);
    if (eyes === "road") road = 1;
    else if (eyes === "phone") road = 0;
    else if (glance <= 0) { road = road ? 0 : 1; glance = road ? 0.45 + 0.3 * chance() : 0.7 + 0.6 * chance(); }
    glance -= STEP;
    const eyesOnRoad = road || (eyes === "both" && danger);
    if (eyesOnRoad) { // where to lean to: along the road, round what lies on it
      const far = was.s + 0.9 * was.v; let to = bend(far);
      const first = near.filter((o) => o.kind !== "puddle" && Math.abs(o.x - bend(o.s)) < 2.8).sort((a, b) => a.s - b.s)[0];
      if (first) { // decides once on which side to pass, and keeps to it
        if (!pass.has(first)) pass.set(first, first.walks ? (first.x > bend(first.s) ? 1 : -1) : first.x > bend(first.s) + 0.15 * (was.x - bend(was.s)) ? -1 : 1); // behind a goat that crosses
        const by = first.x + pass.get(first) * 1.2;
        if (pass.get(first) * (to - by) < 0 || first.s < far) to = pass.get(first) < 0 ? Math.min(to, by) : Math.max(to, by);
      }
      plan = clamp((to - was.x) / Math.max(2.5, 0.9 * was.v) / 0.9, -0.34, 0.34);
    } else plan *= 1 - 0.5 * STEP;
    if (t >= next) {
      const soon = was.lean + 0.42 * was.leanTo, slow = was.v < 3.2;
      let side = soon < plan ? 1 : -1;
      if (Math.abs(soon - plan) < 0.05) side = -last;
      if (side === last && !slow && chance() < 0.1) side = -last;
      pushes.push(side); last = side;
      next = t + (ride.crash ? 0.16 : 0.335) * (1 + (chance() * 2 - 1) * 0.15);
    }
    if (eyes !== "road") {
      if (!target || Math.round(t / STEP) % 30 === 0) {
        const worth = (o) => { const d = o.s - ride.s; return d < -3 || d > 21 ? 0 : o.fresh * ride.fresh[o.kind] * (1.4 - Math.abs(d - 5) / 16); };
        target = [...ride.things].filter((o) => o.kind !== "hole").sort((a, b) => worth(b) - worth(a))[0];
        if (worth(target) < 0.22) target = sunHeight(ride.s) < 0.27 && ride.fresh.sunset > 0.15 ? { kind: "sunset" } : null;
      }
      const want = target ? aimAt(ride, target.kind === "sunset" ? sunPoint(ride) : thingPoint(target)) : { yaw: 0, pitch: -0.05 };
      const quick = 1 - Math.exp(-STEP / 0.16);
      if (!eyesOnRoad || eyes === "phone") aim = { yaw: aim.yaw + (want.yaw - aim.yaw) * quick, pitch: aim.pitch + (want.pitch - aim.pitch) * quick };
    }
    return { pushes, yaw: aim.yaw, pitch: aim.pitch };
  };
}

