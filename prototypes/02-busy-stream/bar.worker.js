// Plays whole rides beside the others, so that 300 seeds stay a matter of seconds.
import { parentPort } from "node:worker_threads";
import { person } from "./bots.js";
import { makeCards } from "./cards.js";
import { ACTS, EASY, filmed, FORKS, free, goOn, isLive, LEVELS, newRide, phoneOf, score, STEP, step, time } from "./rules.js";

// What is played: how somebody rides, then perhaps a level, then perhaps "again" for twelve new streams from the last flag (K2): "hand left normal again"
/** Seeds from to to - 1. rides: how each ended; firsts: with new streams, how the first stream of each ended, which is the same ride without them. */
function play({ kind, from, to }) {
  const rides = [], firsts = [], many = kind.endsWith(" again") ? 12 : 0, words = kind.replace(" again", "").split(" "), level = words.at(-1) in LEVELS ? words.pop() : "easy", eyes = words.join(" ");
  const brought = (ride) => filmed(ride) + Object.values(ride.earned).reduce((sum, n) => sum + n, 0);
  for (let seed = from; seed < to; seed++) {
    let ride = newRide(seed, true, level), hands = person(ride, seed, eyes === "eats" ? "danger" : eyes), eats = eyes === "eats" ? EASY + 20 + ((seed * 37) % 560) : Infinity; let since = null, waits = 0, twice = 0, early = 0, dark = 0, rescues = 0, flat = false, without = 0, taping = false, slips = 0, mends = 0, at = 0, sign = null; const off = [], forks = [], cards = makeCards(); // forks: what each crossing was like (L2, L3)
    const told = () => ({ seed, waits, again: ride.again, over: ride.over, s: ride.s, viewers: ride.viewers, seconds: time(ride), score: score(ride), falls: ride.falls, happened: ride.happened, twice, early, dark, without, off, slips, mends, forks, ways: ride.ways, repairs: ride.repairs, loose: ride.loose, tape: ride.filmed.tape, rescues, rescued: ride.rescued, phone: phoneOf(ride), battery: ride.battery });
    while (!ride.over) {
      const before = ride.act, watched = ride.viewers, n = ride.fork, fork = FORKS[n], here = forks[n]; step(ride, hands());
      for (const event of ride.events) {
        cards.hear(event, ride, time(ride)); if (event.type === "fork") sign = { at: time(ride), shown: 0, over: {}, fell: false }; if (event.type === "fall" && sign) sign.fell = true;
        if (event.type === "way") { const { at: from, ...more } = sign ?? {}; forks[n] = { way: event.way, ...more, s: ride.s, brought: brought(ride), falls: 0, seconds: time(ride), trucks: 0 }; sign = null; }
        if (event.type === "fall" && here && !here.done) { here.falls += 1; if (event.cause === "truck") here.trucks += 1; }
      }
      const card = cards.see(ride, time(ride)); if (sign) { if (card?.what === "fork") sign.shown += STEP; else { const what = card?.what ?? "nothing"; sign.over[what] = (sign.over[what] ?? 0) + STEP; } } // from the sign until somebody has chosen: what stands there instead
      if (sign && sign.ahead === undefined && ride.s >= fork.from) sign.ahead = time(ride) - sign.at; if (here && !here.done && ride.s >= fork.parted.to) Object.assign(here, { done: true, brought: brought(ride) - here.brought, seconds: time(ride) - here.seconds });
      for (const event of ride.events.splice(0)) if (event.type === "rescue") rescues += 1; else if (event.type === "comes off") off.push(event.after); else if (event.type === "fall" && taping) slips += 1;
      taping = ride.tape !== null; if (taping) { mends += STEP; if (ride.s !== at) slips += 1; } at = ride.s; // nobody falls or rolls away while they wind
      if (ride.flat && !flat && ride.battery > 0) dark += 1; flat = ride.flat; if (flat) without += STEP; // dark although a bank has power left; and the seconds without any
      if (ride.s < EASY) early = Math.max(early, watched - ride.viewers); // nobody leaves so soon (G1)
      if (before && ride.act && before !== ride.act) twice += 1; // one ended and another began in the same step
      if (ride.s > eats && ride.belly === null) ride.belly = ACTS.growls; // a bowl, anywhere (K3)
      const [due] = ride.acts, late = ride.belly === 0 && !ride.act && ride.rest <= 0 && isLive(ride) && !ride.crash && !ride.tape && due && ride.s >= due.s && (due.what === "yeti" || free(ride));
      if (late) waits = Math.max(waits, ride.s - (since ??= ride.s)); else since = null; // metres in which something should begin and does not
      if (ride.over && many && !firsts.some((first) => first.seed === seed)) firsts.push(structuredClone(told()));
      if (ride.over && ride.over !== "arrived" && ride.saved && ride.again < many) { ride = goOn(ride); sign = null; cards.clear(); hands = person(ride, seed + 7919 * ride.again, eyes); }
      if (time(ride) > 600) throw new Error(`seed ${seed}: a ride without an end`);
    }
    rides.push(told());
  }
  return { rides, firsts };
}
parentPort.on("message", (job) => parentPort.postMessage(play(job)));

