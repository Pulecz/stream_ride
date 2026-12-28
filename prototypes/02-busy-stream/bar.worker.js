// Plays whole rides beside the others, so that 300 seeds stay a matter of seconds.
import { parentPort, workerData } from "node:worker_threads";
import { person } from "./bots.js";
import { newRide, score, step, time } from "./rules.js";

const { eyes, from, to } = workerData, rides = [];
for (let seed = from; seed < to; seed++) {
  const ride = newRide(seed), hands = person(ride, seed, eyes); let twice = 0;
  while (!ride.over) {
    const before = ride.act; step(ride, hands()); ride.events.length = 0;
    if (before && ride.act && before !== ride.act) twice += 1; // one ended and another began in the same step
    if (time(ride) > 600) throw new Error(`seed ${seed}: a ride without an end`);
  }
  rides.push({ seed, over: ride.over, s: ride.s, viewers: ride.viewers, seconds: time(ride), score: score(ride), falls: ride.falls, happened: ride.happened, twice });
}
parentPort.postMessage(rides);

