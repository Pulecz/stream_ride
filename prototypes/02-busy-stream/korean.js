// Writes docs/korean.md: every sentence of the page in English and in Korean, side by side, for somebody who speaks Korean (D-066).
//   node korean.js
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { words as english } from "./words.js";
import { words as korean } from "./words.ko.js";

const PAGE = new URL("../../docs/korean.md", import.meta.url);
const HEAD = `# The Korean of the game, beside the English

Made by \`make -C prototypes/02-busy-stream korean\` from \`words.js\` and \`words.ko.js\`. Never edited by hand.

A language model wrote the Korean, and nobody who speaks it has checked it. If you do, you can help without writing any code:
[write an issue](https://github.com/Pulecz/stream_ride/issues/new) with the name on the left and the sentence as it should be.
One wrong sentence is enough. What sounds stiff or strange counts as wrong, too.

The game speaks like a friend who is easily excited: short, warm, a little silly. "You" is whoever rides the bicycle and is live.
Numbers and names in the sentences are examples. The names of keys and buttons stay as they are.

`;

// What the sentences with a gap are filled with. A sentence that gets a ride takes what it needs of it.
const RIDE = { score: 1234, road: "ROAD", level: "LEVEL", most: 432, viewers: 21, metres: 628, length: 848, falls: 3, tries: 2, tape: 7, again: 1 };
const GAPS = { rescue: ["toast"], gifts: ["toast"], tries: [2, 1234], numbers: [RIDE], text: [RIDE], album: [5, 17], best: ["LEVEL"], rides: [12], goOn: [294], day: ["DAY"], other: [4711] };

/** Every sentence with its name: what stands in a list or in a part of the words gets the names of all of them. */
function* each(one, other, path = []) {
  if (typeof one === "object") {
    for (const key of Object.keys(one)) yield* each(one[key], other[key], [...path, key]);
    return;
  }
  if (typeof one !== "function") {
    if (one !== "") yield [path, one, other];
    return;
  }
  const gaps = GAPS[path.findLast((name) => name in GAPS)];
  if (!gaps) throw new Error(`${path.join(".")} has a gap, and korean.js does not know with what to fill it`);
  yield [path, one(...gaps), other(...gaps)];
}

export function page() {
  const rows = [...each(english, korean)].filter(([[first]]) => first !== "code" && first !== "name");
  const cell = (text) => String(text).replaceAll("|", "\\|").replaceAll("\n", " ");
  return `${HEAD}| name | English | Korean |\n|---|---|---|\n${rows.map(([path, a, b]) => `| \`${path.join(".")}\` | ${cell(a)} | ${cell(b)} |`).join("\n")}\n`;
}
/** What lies in the folder now, or nothing. */
export const written = () => { try { return readFileSync(PAGE, "utf8"); } catch { return ""; } };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(PAGE, page());
  console.log(`${fileURLToPath(PAGE)}: ${page().split("\n").filter((line) => line.startsWith("| `")).length} sentences`);
}
