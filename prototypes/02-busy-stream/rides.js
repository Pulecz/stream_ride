// Reads logs/ and prints what the bar asks of the owner's own rides: C8. `make rides`
import { readdirSync, readFileSync } from "node:fs";

const folder = new URL("logs/", import.meta.url);
let names = [];
try { names = readdirSync(folder).filter((name) => name.endsWith(".json")).sort(); } catch (error) { if (error.code !== "ENOENT") throw error; }
const rides = names.map((name) => ({ name, ...JSON.parse(readFileSync(new URL(name, folder), "utf8")) })).filter((ride) => !String(ride.device).startsWith("bot"));
if (!rides.length) console.log("No ride of a person is written down yet.");
for (const r of rides) {
  const why = r.falls.map((fall) => fall.cause).join(" ");
  console.log(`${r.name.slice(0, 15)}  ride ${r.ride}  ${r.difficulty ?? "easy"}  ${r.ways ? `ways ${r.ways.map((way) => ["-", "safe", "dangerous"][way]).join(" ")}  ` : ""}${r.again ? `new stream ${r.again} from flag ${r.flag}  ` : ""}${String(r.device).padEnd(8)} ${r.screen.slice(0, 2).join("x")}  ${r.over.padEnd(8)} ${r.seconds} s  ${r.metres} m  best ${r.most}  pushes ${r.pushes.length}  voice ${r.voices}  score ${r.score}  falls ${r.falls.length} ${why}  slow frames ${(100 * r.slow / Math.max(1, r.frames)).toFixed(2)} %, worst ${r.worst} ms${r.means ? `  level ${r.level}, ms a frame at each: ${r.means.map((ms) => ms ?? "-").join(" ")}${r.vain ? `, drew less in vain ${r.vain} times` : ""}` : ""}`);
  if (r.late) console.log(`  the game worked ${r.work} ms on a frame, ${r.busiest} at most; it was busy itself in ${r.heavy} of ${r.slow} late frames; late in each ten seconds: ${r.late.join(" ")}`);
  const by = Object.entries(r.by ?? {}).filter(([, [all, slow]]) => slow > 0.01 * all).map(([what, [all, slow]]) => `${what} ${(100 * slow / all).toFixed(1)} %`); if (by.length) console.log(`  slow in: ${by.join(", ")}`);
}
for (const [kind, name] of [["desktop", "PC"], ["touch", "phone or tablet"]]) {
  const here = rides.filter((r) => r.kind === kind), sum = (key) => here.reduce((all, r) => all + r[key], 0);
  if (rides.length) console.log(here.length ? `C8 ${name}: ${(100 * sum("slow") / Math.max(1, sum("frames"))).toFixed(2)} percent of ${sum("frames")} frames took longer than 20 ms (must be under 1); drawn at ${Math.min(...here.map((r) => r.sharp))} of the sharpness${here.some((r) => r.half) ? ", the phone every second time" : ""}` : `C8 ${name}: no ride yet`);
}
