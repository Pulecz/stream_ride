// Plays whole rides beside the others, so that 300 seeds stay a matter of seconds.
import { parentPort, workerData } from "node:worker_threads";
import { person } from "./bots.js";
import { ACTS, EASY, FORK, goOn, isLive, newRide, PARTED, phoneOf, score, STEP, step, time } from "./rules.js";

const { from, to } = workerData, rides = [], many = workerData.eyes.endsWith(" again") ? 12 : 0, eyes = workerData.eyes.replace(" again", ""); // so many new streams from the last flag (K2)
for (let seed = from; seed < to; seed++) {
  let ride = newRide(seed), hands = person(ride, seed, eyes === "eats" ? "danger" : eyes), eats = eyes === "eats" ? EASY + 20 + ((seed * 37) % 420) : Infinity; let since = null, waits = 0, twice = 0, early = 0, dark = 0, rescues = 0, flat = false, without = 0, taping = false, slips = 0, mends = 0, at = 0; const off = [];
  while (!ride.over) {
    const before = ride.act, watched = ride.viewers; step(ride, hands()); for (const event of ride.events.splice(0)) if (event.type === "rescue") rescues += 1; else if (event.type === "comes off") off.push(event.after); else if (event.type === "fall" && taping) slips += 1;
    taping = ride.tape !== null; if (taping) { mends += STEP; if (ride.s !== at) slips += 1; } at = ride.s; // nobody falls or rolls away while they wind
    if (ride.flat && !flat && ride.battery > 0) dark += 1; flat = ride.flat; if (flat) without += STEP; // dark although a bank has power left; and the seconds without any
    if (ride.s < EASY) early = Math.max(early, watched - ride.viewers); // nobody leaves so soon (G1)
    if (before && ride.act && before !== ride.act) twice += 1; // one ended and another began in the same step
    if (ride.s > eats && ride.belly === null) ride.belly = ACTS.growls; // a bowl, anywhere (K3)
    const [due] = ride.acts, late = ride.belly === 0 && !ride.act && ride.rest <= 0 && isLive(ride) && !ride.crash && !ride.tape && due && ride.s >= due.s && (due.what === "yeti" || ride.s < FORK.from - FORK.sign || ride.s > PARTED.to);
    if (late) waits = Math.max(waits, ride.s - (since ??= ride.s)); else since = null; // metres in which something should begin and does not
    if (ride.over && ride.over !== "arrived" && ride.saved && ride.again < many) { ride = goOn(ride); hands = person(ride, seed + 7919 * ride.again, eyes); }
    if (time(ride) > 600) throw new Error(`seed ${seed}: a ride without an end`);
  }
  rides.push({ seed, waits, again: ride.again, over: ride.over, s: ride.s, viewers: ride.viewers, seconds: time(ride), score: score(ride), falls: ride.falls, happened: ride.happened, twice, early, dark, without, off, slips, mends, took: ride.took, repairs: ride.repairs, loose: ride.loose, tape: ride.filmed.tape, rescues, rescued: ride.rescued, phone: phoneOf(ride), battery: ride.battery });
}
parentPort.postMessage(rides);

