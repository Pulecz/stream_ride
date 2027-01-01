// How an animal turns and moves its legs (DESIGN 7.13). A fast screen shows pictures between two steps of the rules, and in those nothing has moved: whoever
// asks "did it move since the last picture" turns a goat round a hundred times a second. So what counts is where it went during the last tenth of a second.
// Knows no page and no clock, so that a test can show it on any screen (N7).
import { guide, roadOf } from "./rules.js";

const LAST = 0.1, STARTS = 0.4, STOPS = 0.15, CARRIED = 3; // seconds; metres a second; metres at once: it was put somewhere else
const TURNS = 5, LOOKS = 2, WAITS = 1.2, LIFTS = 6; // radians a second on its way, and when it has stopped; seconds before it looks round; how fast the legs get going
const SHAKE = { turns: 3, each: 0.33, wide: 0.8, fast: 7 }; // what a goat does that has crossed the road: so often left and right; seconds; radians to each side; radians a second

/** Where it looks when it stands: 0 along the road, to the right positive. A goat that has crossed the road looks at you, and the one of the lesson is about to trot on. */
export const rests = (thing, ride) => (thing.kind === "sheep" ? 1.57 * (thing.goes || -1) : thing.there ? Math.atan2(ride.x - thing.x, ride.s - thing.s) : (thing.way ?? (thing.x > roadOf(thing) ? -1 : 1)) * (thing === guide(ride) ? 0.4 : 1.2));

export function gait(turn) {
  let x = null, s = 0, sideways = 0, onward = 0, stood = WAITS, side = 0, face = turn; const around = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle)); // the shorter way round
  return {
    turn, walks: false, legs: 0, shook: null, // legs: 0 they stand, 1 they swing as far as they can; shook: seconds since it began to shake, null before that
    /** Once for each picture. seconds: since the last one; rest: where it looks when it stands. */
    tell(thing, seconds, rest) {
      if (x === null || Math.hypot(thing.x - x, thing.s - s) > CARRIED) { x = thing.x; s = thing.s; return this; }
      if (seconds <= 0) return this; // the picture is held still
      const part = 1 - Math.exp(-seconds / LAST); sideways += ((thing.x - x) / seconds - sideways) * part; onward += ((thing.s - s) / seconds - onward) * part; x = thing.x; s = thing.s;
      this.walks = Math.hypot(sideways, onward) > (this.walks ? STOPS : STARTS); stood = this.walks ? 0 : stood + seconds; if (this.walks) face = null; else face ??= rest; // where it looks is chosen once, when it stops
      if (this.shook !== null) this.shook += seconds; else if (thing.there && !this.walks) { this.shook = 0; side = around(this.turn - face) < 0 ? -1 : 1; }
      const shakes = this.shaking(), to = this.walks ? Math.atan2(sideways, onward) : shakes ? face + side * SHAKE.wide * (Math.floor(this.shook / SHAKE.each) % 2 ? -1 : 1) : stood < WAITS && this.shook === null ? this.turn : face;
      const most = (this.walks ? TURNS : shakes ? SHAKE.fast : LOOKS) * seconds; this.turn += Math.min(most, Math.max(-most, around(to - this.turn)));
      this.legs = Math.min(1, Math.max(0, this.legs + (this.walks || shakes ? 1 : -1) * LIFTS * seconds)); return this;
    },
    shaking() { return !this.walks && this.shook !== null && this.shook < SHAKE.turns * SHAKE.each; },
  };
}
