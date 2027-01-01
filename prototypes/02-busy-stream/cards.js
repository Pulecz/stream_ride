// Which card stands on the screen (D-053). There is one place for all of them, and who spoke last used to win: that is how a puddle hid a
// crossing. Now what has to be known stands there by itself, for as long as it is so, and news only goes over it for a moment. No words and no page in here.

import { hears, teaches, time } from "./rules.js";

const FOR = { won: 1.4, lost: 1.4, gift: 2.2, phone: 2.6, rescue: 2.8, way: 3.2 }; // seconds
const FALL = ["phone", "mended"]; // what a fall asks for: the only news that may stand before the card of a crossing

/** What the ride asks for now, the most urgent first. null: nothing. */
export function asks(ride) {
  if (ride.tape) return { what: "tape", look: "lesson" };
  if (ride.asked && !ride.took) return { what: "fork", fork: ride.fork, look: "lesson" };
  if (ride.lesson && teaches(ride)) return { what: "lesson", lesson: ride.lesson.what === "aim" && ride.lesson.side > 0 ? "other" : ride.lesson.what, look: "lesson" }; // it waits until the crossing is behind you (D-055), and the tunnel (D-056)
  return ride.act && (ride.act.what !== "gift" || hears(ride)) ? { what: "act", act: ride.act.what, kind: ride.act.kind, from: ride.act.from, look: "" } : null;
}

const TURN = 0.7; // seconds each pedal is lit as long as nobody has pushed one
/** Which pedal lights up: -1 the left one, 1 the right one, 0 none. Before the first push both take turns, for whoever does not read the
 * card; while pedalling is learnt, and while tape is wound, it is the one that comes next. */
export function nextPedal(ride) {
  if (ride.tape) return -ride.tape.last || -1;
  if (ride.pushes === 0) return Math.floor(time(ride) / TURN) % 2 ? 1 : -1;
  return ride.lesson?.what === "pedal" && teaches(ride) ? -ride.lastSide : 0;
}

/** What is new, or null: nothing that needs a card. */
function news(event) {
  const won = (what, more = {}) => ({ what, look: "won", ...more }), lost = (what, more = {}) => ({ what, look: "lost", ...more });
  switch (event.type) {
    case "learnt": return won("done");
    case "act over": return event.off || ["rain", "rider"].includes(event.what) ? null : event.done ? won("done") : lost("missed", { act: event.what });
    case "act": return event.also ? { what: "gift", from: event.from, look: "" } : null; // somebody gives something while something else goes on
    case "way": return { what: "way", way: event.way, fork: event.fork, look: event.way === 2 ? "lost" : "won" };
    case "phone": return lost("phone", { n: event.n });
    case "mended": return event.whole ? won("mended", { whole: true }) : lost("mended", { whole: false });
    case "comes off": return lost("comes off");
    case "flag": return won("flag");
    case "rescue": return won("rescue", { from: event.from });
    default: return null;
  }
}

export function makeCards() {
  let now = null, ends = 0, late = null;
  const waits = (ride, card) => ride.asked && !ride.took && !FALL.includes(card.what); // while a way is chosen nothing else is said
  return {
    clear() { now = late = null; },
    /** ride: as it is after the event; at: seconds. */
    hear(event, ride, at) {
      const card = news(event); if (!card) return;
      if (ride.lessons.length && !ride.asked && event.type !== "learnt") return; // the card of what is to be learnt stays
      if (event.type === "flag" && ride.act) return;
      if (waits(ride, card)) { if (card.what === "rescue") late = card; return; } // said when the way is chosen
      now = card; ends = at + (FOR[card.what] ?? FOR[card.look]);
    },
    /** What stands there now. */
    see(ride, at) {
      if (now && waits(ride, now)) { if (now.what === "rescue") late = now; now = null; } // the sign came while it stood there
      if (now && at >= ends) { now = null; if (late) { now = late; late = null; ends = at + FOR.rescue; } }
      if (now && ride.tape && now.what !== "phone") now = null; // first the tape
      return now ?? asks(ride);
    },
  };
}
