// Reads logs/ and prints what the bar asks of the owner's own rides: A7 and B2. `make rides`
import { readdirSync, readFileSync } from "node:fs";

const folder = new URL("logs/", import.meta.url);
let names = [];
try { names = readdirSync(folder).filter((name) => name.endsWith(".json")).sort(); } catch (error) { if (error.code !== "ENOENT") throw error; }
const rides = names.map((name) => ({ name, ...JSON.parse(readFileSync(new URL(name, folder), "utf8")) })).filter((ride) => !String(ride.device).startsWith("bot"));
if (!rides.length) console.log("No ride of a person is written down yet.");
for (const r of rides) {
  const why = r.falls.map((fall) => fall.cause).join(" ");
  console.log(`${r.name.slice(0, 15)}  ride ${r.ride}  ${String(r.device).padEnd(8)} ${r.screen.slice(0, 2).join("x")}  ${r.over.padEnd(8)} ${r.seconds} s  ${r.metres} m  best ${r.most}  pushes ${r.pushes.length} refused ${r.refused}  falls ${r.falls.length} ${why}  slow frames ${(100 * r.slow / Math.max(1, r.frames)).toFixed(2)} %, worst ${r.worst} ms`);
}
if (rides.length) {
  const frames = rides.reduce((sum, r) => sum + r.frames, 0), slow = rides.reduce((sum, r) => sum + r.slow, 0), most = Math.max(...rides.map((r) => r.ride));
  console.log(`A7: ${(100 * slow / Math.max(1, frames)).toFixed(2)} percent of ${frames} frames took longer than 20 ms (must be under 1)\nB2: the longest sitting had ${most} rides (a third one was asked for: ${most >= 3 ? "yes" : "no"})`);
}

