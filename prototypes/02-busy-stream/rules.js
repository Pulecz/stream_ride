
// The rules of one ride (DESIGN 7.1 to 7.13). No drawing, no clock, no Math.random: 120 steps a second, chance from a seed.
// The camera of the phone is computed here too, so that what pays is exactly what the picture shows.

export const STEP = 1 / 120;
export const PLANET = 135; // metres from the middle to the ground
export const LENGTH = 2 * Math.PI * PLANET; // once round
export const ROAD = 2.4; // half the width of the road
export const HEDGE = 6; // this far from the middle of the road stands the hedge

const HILLS = [{ from: 300, to: 460, height: 10 }, { from: 562, to: 678, height: 5.5 }];
const SHADOW = { from: 419.5, to: 476.5, fade: 9 }; // no signal behind the first hill

export const RIDE = {
  push: 0.62, topSpeed: 9.5, // a push adds this much speed, less and less towards the top speed
  sameSide: 0.6, // the same pedal twice: the crank has to come round first
  whole: 0.3, least: 0.15, // seconds for a push with its whole force; a quicker one has less, never none, so hammering is no faster
  drag: 0.11, slope: 0.3, grass: 0.28,
  soft: 2, kick: 0.52, more: 0.22, // how much a push leans the bicycle to its side, and how much more each further one on that side
  damping: 2.8, fallsBelow: 1.8, fallsBy: 1, rightsBy: 2, rightsMost: 3.6,
  leanTurns: 0.9, follows: 0.3, // the bicycle goes where it leans; so much of a bend it takes by itself, the rest is yours
  falls: 0.75, // radians
  walking: 2.7, // slower than this, whatever is in the way only stops you; a foot is on the ground below footDown
  footDown: 1.1,
  load: 0.7, // how much the load on the bicycle sways
  brake: 4.6, brakeLean: 4, // metres a second lost each second; and how much a lean grows meanwhile
  stands: 0.6, // slower than this counts as standing
};
export const CRASH = { seconds: 2.6, least: 1.5, pushSaves: 0.22, each: 2, safe: 1.2 }; // so many falls break a phone
export const PHONES = [{ pays: 1 }, { pays: 0.85 }, { pays: 1 }], SWAP = 1.4; // the good one, an old one with a coarse picture, a tablet that hides half the road; and the seconds until the next one is on (D-040)
export const RESCUE = { viewers: 30, below: 28, power: 0.2, shown: 40 }; // once in a ride, for whoever is nearly lost: a full bank and some friends. Only for whoever has shown them something
/** The crossings, one behind the other (D-042, D-052). In metres: the road parts here, and the second way, always the dangerous one, swings out to the left so far and comes back.
 * parted: where they are 7 metres apart, with rocks and hedge between them; whoever is there has chosen. */
export const FORKS = [{ name: "trucks", from: 180, to: 292 }, { name: "wild", from: 504, to: 624, dish: true }, { name: "market", from: 700, to: 804 }].map((fork) => {
  const wide = 13, parts = (Math.acos(1 - 14 / wide) / (2 * Math.PI)) * (fork.to - fork.from); return { ...fork, wide, parted: { from: fork.from + parts, to: fork.to - parts } };
});
const [TRUCKS, WILD, MARKET] = FORKS, HOLES = 7; // so many holes lie on the wild way
export const SIGN = { metres: 26, seconds: 4.6, quiet: 54 }; // a crossing is announced so far and so long before the road begins to part, and nothing new begins so many metres before it (D-053)
/** The road with the trucks. Metres from its middle: the path at the edge and half its width, the lane; then the truck itself and how it drives. blows, pulls: what its wind does to who rides beside it, and so many metres behind it; aside: what one seen from the other road is worth. */
export const TRUCK = { path: 1.68, half: 0.73, lane: -1, wide: 1.25, long: 7.4, speed: 12, from: 46, first: 0.3, every: 2.8, turns: 0.035, honks: 16, blows: 0.7, pulls: 14, draft: 14, aside: 0.55 };
/** Checkpoints: behind the lesson, behind the trucks, behind the tunnel, behind the wild crossing (D-047). */
export const FLAGS = [100, 294, 476, 628];
/** What a level changes (D-051). keeps, least: the part of the viewers that comes to a new stream, and how many at least; the rest are factors, and holes that lie there besides. easy is the game as it was. */
export const LEVELS = {
  easy: { flags: true, keeps: 1, least: 100, leaves: 1.27, bored: 1, holes: 0, rest: 1, double: false },
  normal: { flags: true, keeps: 0.5, least: 60, leaves: 1.5, bored: 1.85, holes: 0, rest: 0.8, double: false },
  hard: { flags: false, keeps: 0, least: 0, leaves: 1.75, bored: 2.15, holes: 5, rest: 0.5, double: true },
};
const rulesOf = (ride) => LEVELS[ride.level];
export const DISH = { upright: 0.2, finds: 1.1, loses: 0.45, drain: 1 / 14 }; // radians; seconds to find the satellite and to lose it; banks a second, a lot more than the phone
export const TAPE = { turns: 8, metre: 0.6, fresh: 0.7, holds: 30, each: 6, kick: 0.5, laugh: 14, old: 0.25 }; // changes of the side for a whole repair; metres of tape for each; seconds a turn is worth looking at; "good enough" holds so many metres and more for each turn (D-041)
export const STREAM = { start: 100, leak: 3.0, bored: 1.8, shown: 0.17, leakPer: 0.006, tires: 0.9, wearsOut: 4.0, freshAgain: 0.012, again: 0.55, stay: 1, dark: 0.75 }; // dark: so many of those who would leave do so in the tunnel, which is 7 metres longer for the phone than it was
export const BATTERY = { banks: 3, drain: 1 / 50, charge: 0.009, chargesAbove: 4.5, wakes: 0.1 }; // banks a second; an empty one wakes the phone only when it has a little
export const VALUE = { goat: 66, fan: 34, soup: 70, puddle: 58, sunset: 50, rider: 60, sheep: 20, scooter: 70, train: 90, ufo: 150, rocket: 230, yeti: 330, truck: 155, band: 130, tape: 74, party: 70 }; // what is not in here cannot be filmed
export const EASY = 100; // metres at the start without holes, without fans in the way, without falling by balance; nobody leaves the stream and no phone breaks (D-045)
export const LESSONS = ["pedal", "aim", "thanks", "brake", "scream"], LEARN = { turns: 4, aims: 0.25, shows: 2, brakes: 0.25, rest: 1.2, ahead: 3.2, more: 1.4, beside: 3.4, slack: 0.5, round: 7, pays: 0.12 }; // changes of the side; radians; seconds on each side; and there walks the goat, where a phone held straight does not show it, and so far ahead it changes the side; what its picture is worth, or learning once more would bring the best scores
export const VOICE = { wait: 0.45, scream: 0.02, cheeky: 5, cheek: 3.5, tires: 0.5, rests: 0.05, wobble: 0.75, far: 9, thanks: 0.2, late: 0.05, grace: 0.8 }; // what pays is a part of those who watch: a voice without pictures keeps nobody
export const ACTS = {
  rest: 1.5, gift: 5, film: 14, filmFor: 3, coast: 4, puddle: 12, rain: 9, rider: 16, wind: 7, blows: 0.85, still: 9, stillFor: 2, fast: 11, fastFrom: 7,
  ufo: 10, rocket: 10, yeti: 9.5, ignites: 1.4, skyFor: 1.4, scooter: 13, scooterWaits: 5, scooterFor: 0.9, sheep: 16, eat: 16, eatFor: 1.8, growls: 13, toilet: 16, toiletFor: 2.4, missed: 0.1,
  pays: { film: 0.2, coast: 0.1, puddle: 0.15, wind: 0.08, still: 0.15, fast: 0.15, ufo: 0.12, rocket: 0.12, yeti: 0.12, scooter: 0.12, sheep: 0.06, train: 0.06, eat: 0.22, toilet: 0.1 },
}; // seconds; pays: a part of those who watch
/** What a ride can draw. Each ride gets some of them, where and in what order the seed says. Take a word out, and it never comes. */
export const EVENTS = ["film", "rain", "rider", "coast", "fast", "puddle", "wind", "still", "train", "sheep", "scooter", "ufo", "rocket", "eat"];
export const TRAIN = { closes: 1.6, comes: 1.4, speed: 24, cars: 5, long: 7, from: 64, warns: 2.9, stop: 1.15, track: 3.4 }; // the rails lie this far behind the barrier
export const TUNNEL = { from: SHADOW.from + 6.5, to: SHADOW.to - 6.5 }; // the reason for no signal: none from one end to the other (D-056)
const SIZE = { goat: 0.55, fan: 0.85, soup: 0.5, puddle: 0.9, rider: 0.4, sheep: 0.5, scooter: 0.85, train: 2.4, ufo: 2.6, rocket: 5, yeti: 1.3, truck: 2, band: 1.5, tape: 0.45, party: 3.5 }; // radius, metres
const MIDDLE = { goat: 0.6, fan: 1, soup: 0.95, puddle: 0.05, rider: 1.45, sheep: 0.55, scooter: 1.1, train: 1.9, ufo: 0, rocket: 4, yeti: 2.6, truck: 1.9, band: 1.5, tape: 1.2, party: 3.5 }; // height of its middle
export const KINDS = Object.keys(VALUE);
export const LENS = { x: 0.62, y: 0.39 }; // half the picture, as the tangent of its angle
export const AIM = { yaw: 2.6, up: 0.75, down: 0.75, speed: 9 };
export const SUN_SIDE = 0.95;
const ARM = { ahead: 0.95, beside: 0.4, up: 0.65, mends: 0.05 }; // metres; lower when something is mended, at the height of the bags
export const SEAT = { back: 0.64, beside: 0.1, high: [1.58, 1.33, 1.04], middle: 0.53 }; // the goat on the bags: lower with every bag that is gone. world.js puts it there
export const seatHigh = (ride) => SEAT.high[Math.min(ride.lost, SEAT.high.length - 1)];
const BUSH = 1.35; // the hedge is so high
const COVERS = { goat: 0.5, fan: 0.5, sheep: 0.6, soup: 0.4, scooter: 0.7, train: 2.4, truck: 1.6 }; // radius, metres: so much of what is behind it does a thing hide

const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const smooth = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function mix(...parts) { let x = 0, y = 0, z = 0; for (const [k, v] of parts) { x += k * v[0]; y += k * v[1]; z += k * v[2]; } return [x, y, z]; }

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

const sumOf = (s, of) => { let sum = 0; for (const hill of HILLS) if (s > hill.from && s < hill.to) sum += of(hill, (2 * Math.PI * (s - hill.from)) / (hill.to - hill.from)); return sum; };
export const ground = (s) => sumOf(s, (hill, a) => hill.height * 0.5 * (1 - Math.cos(a)));
export const grade = (s) => sumOf(s, (hill, a) => ((hill.height * Math.PI) / (hill.to - hill.from)) * Math.sin(a));
const TURN = (2 * Math.PI) / LENGTH, WAVES = [4.68, 1.3], BEGINS = [0.48, 1.7]; // where the two waves begin: so that the road is nearly straight where a crossing begins, since a curve there carried people onto a way they had not chosen
export const bend = (s) => WAVES[0] * Math.sin(5 * TURN * s + BEGINS[0]) + WAVES[1] * Math.sin(9 * TURN * s + BEGINS[1]); // the middle of the road
export const bendTo = (s) => TURN * (5 * WAVES[0] * Math.cos(5 * TURN * s + BEGINS[0]) + 9 * WAVES[1] * Math.cos(9 * TURN * s + BEGINS[1]));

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

/** The crossings. bend is the old road, second the dangerous one; apart from there they are the same. */
export const forkAt = (s) => FORKS.find((fork) => s > fork.from && s < fork.to) ?? null;
export const inFork = (s) => FORKS.some(({ parted }) => s > parted.from && s < parted.to);
export const second = (s) => { const fork = forkAt(s); return fork ? bend(s) - 0.5 * fork.wide * (1 - Math.cos((2 * Math.PI * (s - fork.from)) / (fork.to - fork.from))) : bend(s); };
const secondTo = (s) => { const fork = forkAt(s); return fork ? (-(fork.wide * Math.PI) / (fork.to - fork.from)) * Math.sin((2 * Math.PI * (s - fork.from)) / (fork.to - fork.from)) : 0; }; // how it leaves the old road
/** The middle of the road this ride is on. ride.way: 0 only one road, 1 the safe one, 2 the dangerous one. */
export const middle = (ride, s) => (ride.way === 2 ? second(s) : bend(s));
/** Where one rides best on the dangerous way: in its middle, and beside the trucks on the path. */
export const pathOf = (s) => second(s) + (forkAt(s) === TRUCKS ? TRUCK.path * smooth(Math.min(s - TRUCKS.parted.from, TRUCKS.parted.to + 8 - s) / 12) : 0);
export const lineOf = (ride, s) => (ride.way === 2 ? pathOf(s) : bend(s));
/** Where the trucks drive: in from the left, along the second way, and out to the left again, before the two roads are one. */
const BENDS = { into: TRUCKS.parted.from + 13, out: TRUCKS.parted.to - 3 };
export const laneOf = (s) => second(s) + TRUCK.lane - TRUCK.turns * (Math.max(0, s - BENDS.out) ** 2 + Math.max(0, BENDS.into - s) ** 2);
export const laneTo = (s) => bendTo(s) + secondTo(s) - 2 * TRUCK.turns * (Math.max(0, s - BENDS.out) - Math.max(0, BENDS.into - s));
const onDish = (ride) => ride.way === 2 && Boolean(FORKS[ride.fork]?.dish);
/** The same for the cameras, which do not jump from the one road to the other. */
export const along = (ride, s) => bend(s) + ride.turns * (second(s) - bend(s));
export const alongTo = (ride, s) => bendTo(s) + ride.turns * secondTo(s);
/** So far to the left and to the right may somebody ride: up to the hedge, and up to what stands between the two roads. */
function edges(ride) {
  const { s } = ride, near = bend(s), far = second(s); if (!inFork(s)) return [far - HEDGE, near + HEDGE];
  const between = (near - far) / 2 - 0.5; return ride.way === 2 ? [far - HEDGE, far + between] : [near - between, near + HEDGE];
}
/** The side one rides on decides, until something stands between the two roads. ride.fork: which crossing comes next, or is here; took: what was chosen there. */
function parts(ride) {
  const { s } = ride; while (s >= FORKS[ride.fork]?.to) { ride.fork += 1; ride.asked = false; ride.took = ride.way = 0; }
  const fork = FORKS[ride.fork];
  if (fork && !ride.asked && s > fork.from - Math.max(SIGN.metres, SIGN.seconds * ride.v)) { ride.asked = true; ride.events.push({ type: "fork", fork: ride.fork }); callOff(ride, ["train", "rider", "rain"]); }
  if (!fork || s <= fork.from) ride.way = 0;
  else if (!inFork(s) || !ride.way) ride.way = Math.abs(ride.x - second(s)) < Math.abs(ride.x - bend(s)) ? 2 : 1;
  if (inFork(s) && !ride.took) {
    ride.took = ride.ways[ride.fork] = ride.way; ride.events.push({ type: "way", way: ride.way, fork: ride.fork });
    if (ride.way === 2) { leaves(ride, "scared"); callOff(ride); ride.acts = ride.acts.filter((act) => act.s > fork.parted.to); if (fork === WILD) ride.acts.unshift({ s, what: "yeti" }); } // what was to happen on the other way does not
  }
  ride.turns += clamp((ride.way === 2 ? 1 : 0) - ride.turns, -1.5 * STEP, 1.5 * STEP);
}
/** Whether something new may begin: not shortly before a crossing, not while the way is chosen, and on the dangerous ways only what lives there. */
export function free(ride) { const fork = FORKS[ride.fork]; return !fork || ride.s < fork.from - SIGN.quiet || ride.s > fork.parted.to || (ride.took === 1 && !fork.dish); }
/** What still runs when a crossing comes ends, and costs nothing (D-053). but: what may go on, since it asks for nothing. */
function callOff(ride, but = []) {
  const { act } = ride; if (ride.also) ride.also = null; if (!act || but.includes(act.what)) return;
  if (act.what === "scooter") act.thing.drops = true; else if (["ufo", "rocket"].includes(act.what)) act.thing.passed = act.thing.gone = true;
  ride.act = null; ride.rest = ACTS.rest; ride.events.push({ type: "act over", what: act.what, done: false, off: true });
}

/** The sun goes down while you ride: high at the start, on the edge of the world near the end. */
export const sunHeight = (s) => 1.05 * (1 - s / (0.86 * LENGTH));
export const signal = (s) => 1 - smooth((s - SHADOW.from) / SHADOW.fade) * smooth((SHADOW.to - s) / SHADOW.fade);

// ---- a ride

// Where something can happen, and where the road is right for it. Between them lies what is only there to be seen.
// by: each place lies so many metres elsewhere in every ride. not: what has no room there, or is not seen there. beside: on the safe way of a crossing.
const BESIDE = ["coast", "fast", "train", "ufo", "rocket"];
const SPOTS = [
  { s: 106, by: [0, 6], not: ["coast", "fast", "scooter", "rain", "ufo", "rocket"] }, { s: TRUCKS.parted.from + 2, by: [0, 9], not: BESIDE }, { s: 316, by: [-8, 10], not: ["coast", "fast", "train"] },
  { s: 384, by: [-10, 12], not: ["train", "scooter", "ufo", "rocket"] }, { s: 632, by: [0, 8], not: ["train", "scooter", "rain", "ufo", "rocket"] }, { s: MARKET.parted.from + 2, by: [0, 9], not: BESIDE },
];
const PRESENTS = [272, 604], LOOSE = 8, NEW = 4; // metres; so many holes lie anywhere
const PICKY = ["train", "ufo", "rocket", "scooter", "coast", "fast", "rain"]; // these choose their place first
export const PAD = 26; // metres beside the road: where a rocket starts
const shuffled = (chance, list) => { const deck = [...list]; for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } return deck; };

/** A thing on the road. All of them have the same fields in the same order, used or not: each step looks at every one of them, and then the engine reads them three times as fast. */
const put = (kind, s, x, more = {}) => Object.assign({ kind, s, x, fresh: 1, seen: 0, passed: false, gone: undefined, runs: undefined, on: undefined, goes: undefined, walks: undefined, jumps: undefined, happy: undefined, road: undefined, way: undefined, there: undefined, high: undefined, v: undefined, side: undefined, eaten: undefined, bites: undefined }, more);

/** Draws the road, from the whole deck and nothing else, so that the same seed is the same road for everybody (D-043). */
function drawn(chance) {
  const fresh = shuffled(chance, EVENTS).slice(0, SPOTS.length), rank = (what) => (PICKY.indexOf(what) + PICKY.length + 1) % (PICKY.length + 1);
  const places = shuffled(chance, SPOTS.map((_, i) => i)), moved = SPOTS.map(({ s, by: [least, most] }) => s + least + (most - least) * chance()), acts = PRESENTS.map((s) => ({ s: s + 10 * chance(), what: "gift" }));
  for (const what of fresh.sort((a, b) => rank(a) - rank(b))) {
    const i = places.findIndex((n) => !SPOTS[n].not.includes(what)); acts.push({ s: moved[places.splice(Math.max(0, i), 1)[0]], what: i < 0 ? "gift" : what });
  }
  acts.sort((a, b) => a.s - b.s);

  const side = () => (chance() < 0.5 ? -1 : 1), near = (s, spread = 7) => s + (chance() * 2 - 1) * spread, list = [];
  const add = (kind, s, x, more = {}) => { const thing = put(kind, s, bend(s) + x, more); list.push(thing); return thing; };
  const see = { goat: (s) => add("goat", s, side() * 3.1), walker: (s) => add("goat", s, side() * 3.4, { walks: true }), fan: (s) => add("fan", s, side() * 1.9), soup: (s) => add("soup", s, side() * 3.1), puddle: (s) => add("puddle", s, (chance() - 0.5) * 1.2) };
  see.goat(near(26, 4)); see.fan(near(80)); acts.unshift({ s: 58, what: "gift" }); // the first goat and the first present, in every ride
  for (const act of acts) { // what an event needs stands where it will be asked for
    const s = act.s;
    if (act.what === "film") act.thing = see[["goat", "fan", "soup", "puddle", "walker"][Math.floor(chance() * 5)]](s + 20);
    else if (act.what === "rider") act.thing = see.goat(s + 18);
    else if (act.what === "puddle") act.thing = see.puddle(s + 26);
    else if (act.what === "eat") act.thing = see.soup(s + 24);
    else if (act.what === "rocket") act.pad = { s: s + 42, side: acts.indexOf(act) % 2 ? 1 : -1 }; // known from the start, so that no house stands in front of it
    else if (act.what === "train") { act.thing = add("crossing", s + 30, 0, { down: 0, blinks: false }); add("rails", s + 30 + TRAIN.track, 0); }
    else if (act.what === "sheep") { const from = side(); act.flock = Array.from({ length: 6 + Math.floor(3 * chance()) }, (_, i) => add("sheep", s + 27 + (chance() - 0.5) * 1.6, from * (3.3 + 0.95 * i + (i > 2 ? 2.2 : 0)), { goes: -from })); }
  }
  const seen = shuffled(chance, ["goat", "walker", "fan", "soup", "fan", "walker", "soup", "goat", "puddle"]);
  moved.forEach((s, i) => { see[seen[i]](s + 34 + 14 * chance()); if (i === 2 || i === 4) add("hole", s + 45 + 3 * chance(), (chance() * 2 - 1) * 1.3); });
  for (let i = 0; i < LOOSE; i++) hole(list, add, 130 + ((LENGTH - 175) * (i + chance())) / LOOSE, chance);
  add("goat", near(WILD.from + 60), 3.1); // all there is to see on the safe way behind the tunnel
  const across = ({ parted }, part) => parted.from + (parted.to - parted.from) * part, there = (kind, s, x, more = {}) => add(kind, s, second(s) - bend(s) + x, { road: 2, ...more });
  for (let i = 0; i < HOLES; i++) { const s = WILD.parted.from + 4 + ((WILD.parted.to - WILD.parted.from - 6) * (i + 0.8 * chance())) / HOLES; there("hole", s, (chance() * 2 - 1) * 1.4); }
  ["fan", "soup", "goat", "fan", "soup", "fan"].forEach((kind, i) => { const way = side(); there(kind, across(MARKET, 0.1 + 0.13 * i + 0.05 * chance()), way * (kind === "fan" ? 1.9 : 3.1), kind === "goat" ? { walks: true } : {}); }); there("band", across(MARKET, 0.93), -4.3); // everything worth filming, and everybody in the way
  see[chance() < 0.5 ? "goat" : "soup"](near(376, 5)); see[seen[6]](near(489, 4)); see[seen[7]](near(815, 4)); add("party", LENGTH - 5, 0);
  return { acts, list: list.filter((o) => o.s < LENGTH - 4 && !(o.kind === "hole" && mean(o.s))) }; // taken out at the end, so that all other things stay where they were
}
const mean = (s) => (s > TUNNEL.to && s < TUNNEL.to + 25) || FLAGS.some((flag) => s >= flag && s < flag + 15); // eyes that come out of the dark, and a stream that has just begun
/** One more hole, where there is room for it: not at a crossing, not on the rails and not right behind another one. */
function hole(list, add, s, chance) { const x = (chance() * 2 - 1) * 1.3; if (!FORKS.some((fork) => s > fork.from - 5 && s < fork.to) && !list.some((o) => ["crossing", "rails", "hole"].includes(o.kind) && Math.abs(o.s - s) < 7)) add("hole", s, x); }
/** What a harder level puts on the same road: holes, and nothing else (D-051). */
function harder(list, seed, holes) {
  const chance = random(seed ^ 0x6d2b79f5), more = [], dig = (kind, s, x) => { if (!mean(s)) more.push(put(kind, s, bend(s) + x)); };
  for (let tries = 0; more.length < holes && tries < 400; tries++) hole([...list, ...more], dig, 112 + (LENGTH - 160) * chance(), chance); // the crossings take much of the road, so it looks until it has found room
  return [...list, ...more];
}

/** The first seed from this one on whose road has at least NEW events that were not in the ride before (D-027); not only new ones, or two sets would take turns. */
export function another(last, seed) {
  for (let tries = 0; tries < 200; tries++) { if (newRide(seed).drawn.filter((what) => !last.includes(what)).length >= NEW) break; seed += 1; }
  return seed;
}

/** taught: false for somebody who has to learn it first; the road is the same. */
export function newRide(seed, taught = true, level = "easy") {
  const chance = random(seed), { acts, list } = drawn(chance), each = (value) => Object.fromEntries(Object.keys(VALUE).map((kind) => [kind, value]));
  if (!taught) acts.shift(); // then the first present waits until it is explained
  return {
    lessons: taught ? [] : [...LESSONS], lesson: null, learnt: 0.6,
    acts, drawn: acts.map((act) => act.what).filter((what) => what !== "gift"), act: null, braking: false, sinceBrake: 9, still: 0, belly: null, away: 0, happened: [], cheek: 0, nextCheek: 9, throat: 1, quiet: 0, owed: 0, rest: 0, interest: 0.5, rider: null, mouth: 0,
    earned: { thanks: 0, scream: 0, dare: 0 },
    seed, steps: 0, s: 0, x: bend(0), v: 0, lean: 0, leanTo: 0, sway: 0, swayTo: 0, wind: 0,
    lastSide: 0, run: 0, sinceSide: [9, 9], sincePush: 9,
    yaw: 0, pitch: 0, viewers: STREAM.start, most: STREAM.start, battery: BATTERY.banks, flat: false, cracks: 0, swap: 0, lost: 0, rescued: null, showed: 0, stays: 0, flag: 0, saved: null, again: 0, tape: null, loose: null, repairs: [], fork: 0, ways: FORKS.map(() => 0), way: 0, took: 0, turns: 0, asked: false, trucks: 0, truck: TRUCK.first, also: null, dish: 0, wet: 0, safe: 0,
    crash: null, crashFresh: 1, fresh: each(1), inPicture: null, spot: null, gain: 0, shows: 0,
    pushes: 0, falls: [], filmed: { ...each(0), crash: 0 },
    level, things: harder(list, seed, LEVELS[level].holes), over: null, noise: Math.floor(chance() * 4294967296), events: [],
  };
}

export const time = (ride) => ride.steps * STEP;
/** Whether anything gets through. Without a signal nobody hears or sees you, and what they wait for stands still until it is back (D-056). */
export const hears = (ride) => ride.battery > 0 && !ride.flat && reach(ride) > 0.2;
export const isLive = (ride) => hears(ride) && ride.away <= 0 && ride.swap <= 0; // away: "be right back"
/** Which phone films: 0, 1 or 2. The last one stays in the hand when it is broken. */
export const phoneOf = (ride) => Math.min(PHONES.length - 1, Math.floor(ride.cracks / CRASH.each));
const NO_MORE = PHONES.length * CRASH.each;

/** What reaches the phone: the masts, and on the wild way only the dish. */
export function reach(ride) {
  if (!onDish(ride)) return signal(ride.s);
  const far = smooth((ride.s - WILD.parted.from) / SHADOW.fade) * smooth((WILD.parted.to - ride.s) / SHADOW.fade); return signal(ride.s) * (1 - far) + ride.dish * far;
}
/** The dish finds its satellite while the bicycle is upright, and it needs a lot of power. */
function dish(ride) {
  const finds = onDish(ride) && ride.battery > 0 && !ride.flat && !ride.crash && Math.abs(ride.lean) < DISH.upright;
  ride.dish = clamp(ride.dish + STEP * (finds ? 1 / DISH.finds : -1 / DISH.loses), 0, 1); if (onDish(ride) && inFork(ride.s)) ride.battery = Math.max(0, ride.battery - DISH.drain * STEP);
}

/** Where the phone is and where it looks. In a fall it flies and turns over. */
export function phone(ride) {
  const { ahead, right, up } = axes(ride.s, ride.x);
  let yaw = Math.atan(alongTo(ride, ride.s)) + 0.45 * RIDE.leanTurns * ride.lean + ride.yaw, pitch = ride.pitch, roll = 0.5 * ride.lean, high = 1.55;
  if (ride.crash) {
    const t = ride.crash.at / ride.crash.seconds;
    high += 9 * t * (1 - t); yaw += ride.crash.side * 7 * t; pitch = pitch * (1 - t) - 0.55 * Math.sin(Math.PI * t); roll += ride.crash.side * 9 * t * (1 - t);
  }
  const back = ride.crash ? 0 : smooth((Math.abs(ride.yaw) - 1.6) / 0.7); // whoever films behind them stretches the arm: forward, up, and to the other side
  const look = mix([Math.cos(pitch) * Math.cos(yaw), ahead], [Math.cos(pitch) * Math.sin(yaw), right], [Math.sin(pitch), up]);
  const flat = mix([Math.cos(yaw), right], [-Math.sin(yaw), ahead]), over = cross(flat, look);
  return {
    eye: place(ride.s + ARM.ahead * back, ride.x - Math.sign(ride.yaw) * ARM.beside * back, high + (ride.tape ? ARM.mends : ARM.up) * back), look,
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
  return { good: size < 0.1 ? 0 : clamp(size / 0.45, 0, 1) ** 1.8 * (1 - 0.85 * clamp(Math.max(u * u, w * w), 0, 1)), u, w, size };
}
export const sunPoint = (ride) => {
  const { ahead, right, up } = axes(ride.s, ride.x), h = sunHeight(ride.s), c = Math.cos(h);
  return mix([1, place(ride.s, ride.x, 1.5)], [400 * c * Math.cos(SUN_SIDE), ahead], [400 * c * Math.sin(SUN_SIDE), right], [400 * Math.sin(h), up]);
};
/** The goat on the bags sits behind you: turn the phone all the way round. */
export const riderThing = (ride) => ({ kind: "rider", s: ride.s - SEAT.back, x: ride.x + SEAT.beside, high: seatHigh(ride) + SEAT.middle - MIDDLE.rider, fresh: ride.rider.fresh });
/** What is being mended hangs at the back of the bicycle as well. */
export const tapeThing = (ride) => ({ kind: "tape", s: ride.s - SEAT.back, x: ride.x, fresh: ride.tape.fresh });
export const thingPoint = (thing) => place(thing.s, thing.x, MIDDLE[thing.kind] + (thing.high ?? 0));
/** Where the hand has to point the phone, so that this place is in the middle of the picture. */
export function aimAt(ride, point) {
  const { ahead, right, up } = axes(ride.s, ride.x), to = mix([1, point], [-1, phone(ride).eye]);
  const yaw = Math.atan2(dot(to, right), dot(to, ahead)) - Math.atan(alongTo(ride, ride.s)) - 0.4 * ride.lean;
  return { yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)), pitch: Math.atan2(dot(to, up), Math.hypot(dot(to, right), dot(to, ahead))) };
}
export function look(ride, thing, camera = phone(ride)) {
  if (thing.kind === "sunset") {
    const h = sunHeight(ride.s);
    if (h > 0.27 || h < -0.17) return { good: 0, u: 0, w: 0 };
    const seen = inFrame(camera, sunPoint(ride), 400); // always large enough
    return { ...seen, good: Math.abs(seen.u) < 1 && Math.abs(seen.w) < 1 ? seen.good : 0 };
  }
  const seen = inFrame(camera, thingPoint(thing), SIZE[thing.kind]);
  return seen.good && (behindTheStalls(ride, thing) || behindTheHedge(ride, thing, camera) || covered(ride, thing, camera)) ? { ...seen, good: 0 } : seen;
}
/** What starts or flies beside the road is seen only above the hedge. */
function behindTheHedge(ride, thing, camera) {
  if (thing.kind !== "rocket" && thing.kind !== "ufo") return false;
  const from = ride.x - bend(ride.s), to = thing.x - bend(thing.s), part = (Math.sign(to) * (HEDGE + 1) - from) / (to - from), over = mix([1 - part, camera.eye], [part, place(thing.s, thing.x, thing.high)]); // its foot
  return Math.sqrt(dot(over, over)) - PLANET - ground(ride.s + part * (thing.s - ride.s)) < BUSH;
}
/** The band plays at the far edge of the market street: from the safe road stalls and bushes hide it. People and bowls nearer by are seen over the bushes. */
const behindTheStalls = (ride, thing) => thing.kind === "band" && ride.way !== 2 && bend(ride.s) - second(ride.s) > 7;
/** Whether something nearer stands in front of the middle of it. */
function covered(ride, thing, camera) {
  if (thing.kind === "rider" || thing.kind === "tape") return false;
  const to = mix([1, thingPoint(thing)], [-1, camera.eye]), far = Math.sqrt(dot(to, to));
  return ride.things.some((o) => {
    if (Math.abs(o.s - ride.s) > far || o === thing || o.on || o.gone || !(o.kind in COVERS)) return false;
    const by = mix([1, thingPoint(o)], [-1, camera.eye]), near = Math.sqrt(dot(by, by)); if (near > far - 0.5) return false;
    const wide = COVERS[o.kind], front = wide < 1 ? Math.max(0.1, near - 0.8) : near; // a goat right in front of the phone is nearer with its head than with its middle, and hides half the picture
    return dot(to, by) / (far * near) > Math.cos(Math.atan(wide / front));
  });
}

function fall(ride, cause) {
  if (ride.crash || ride.safe > 0) return;
  const live = isLive(ride);
  ride.crash = { at: 0, seconds: CRASH.seconds, cause, side: ride.lean < 0 ? -1 : 1, v: ride.v, pays: live ? (28 + 5 * ride.v) * ride.crashFresh : 0 };
  if (live) ride.crashFresh *= 0.3;
  ride.lost += 1; if (ride.s >= EASY) { ride.cracks += 1; if (ride.cracks % CRASH.each === 0 && ride.cracks < NO_MORE) ride.swap = SWAP; } // before that the phone lands in the grass
  leaves(ride, "thrown"); if (ride.act) ride.act.fell = true;
  ride.falls.push({ cause, s: Math.floor(ride.s), t: Math.round(time(ride) * 10) / 10 });
  ride.events.push({ type: "fall", cause });
}

/** The goat on the bags goes. */
function leaves(ride, why) {
  if (!ride.rider) return;
  ride.rider = null; ride.events.push({ type: "rider left", why });
  if (ride.act?.what === "rider") end(ride, true);
}

/** The barrier that is down in front of you, or nothing. */
const barrier = (ride) => { const o = ride.act?.what === "train" ? ride.act.thing : null; return o && o.down > 0.6 && !o.passed ? o : null; };
function held(ride, before) { // nobody goes through a closed barrier, not even falling
  const o = barrier(ride); if (!o || before > o.s - TRAIN.stop || ride.s < o.s - TRAIN.stop) return false;
  ride.s = o.s - TRAIN.stop; return true;
}

/** Left, right, left, right winds the tape round what came loose. The same side twice winds nothing. */
function wind(ride, side) {
  const { tape } = ride, turns = tape.last !== side; tape.last = ride.lastSide = side; ride.sincePush = 0; if (!turns) return;
  tape.turns += 1; tape.winds = TAPE.fresh; ride.events.push({ type: "wind", side, n: tape.turns }); if (tape.turns >= TAPE.turns) mended(ride, true);
}
/** whole: it holds to the end. Otherwise it was good enough, and comes off again on the way. */
function mended(ride, whole) {
  const { turns } = ride.tape; ride.tape = null; ride.v = 2.2; ride.safe = CRASH.safe; ride.repairs.push({ whole, turns, s: ride.s, off: false });
  ride.loose = whole ? null : ride.s + TAPE.holds + TAPE.each * turns; ride.events.push({ type: "mended", whole });
}
function comesOff(ride) {
  const last = ride.repairs.at(-1); last.off = true; ride.loose = null; ride.leanTo += (ride.lean < 0 ? -1 : 1) * TAPE.kick; if (isLive(ride)) pay(ride, TAPE.laugh, "dare"); ride.events.push({ type: "comes off", after: ride.s - last.s });
}

function push(ride, side) {
  const i = side < 0 ? 0 : 1;
  if (ride.crash) { // whoever tramples gets up sooner
    if (ride.crash.at > 0.3) ride.crash.seconds = Math.max(CRASH.least, ride.crash.seconds - CRASH.pushSaves);
    return;
  }
  if (ride.tape) return wind(ride, side);
  const same = ride.lastSide === side, strong = (seconds) => clamp(seconds / RIDE.whole, RIDE.least, 1), force = strong(ride.sincePush);
  const leans = same ? force : strong(ride.sinceSide[i] / 2); // half a turn of the crank: in an uneven left-right both sides lean alike, or it would drift (D-035)
  ride.run = same ? ride.run + force : 0;
  ride.v += force * RIDE.push * (same ? RIDE.sameSide : 1) * Math.max(0, 1 - ride.v / RIDE.topSpeed);
  ride.leanTo += side * leans ** RIDE.soft * RIDE.kick * (1 + RIDE.more * ride.run);
  if (ride.act?.what === "coast" && ride.act.at > VOICE.grace) end(ride, false);
  if (!same && ride.lesson?.what === "pedal" && (ride.lesson.held += 1) >= LEARN.turns) learnt(ride);
  ride.lastSide = side; ride.sincePush = 0; ride.sinceSide[i] = 0; ride.pushes += 1;
  ride.events.push({ type: "push", side });
}

// ---- the voice, and what happens besides the road

// A voice without pictures keeps nobody: all of this pays only as far as the phone has shown something lately.
// Not quite in step with the crowd: it helps a small one, and does not make a large one explode.
const crowd = (ride) => 70 + 0.5 * ride.viewers;
const pay = (ride, viewers, what) => { if (!hears(ride)) return; /* nobody has seen it (D-056) */ ride.owed += viewers * ride.interest; ride.earned[what] += viewers * ride.interest; };
function end(ride, done) {
  const { what } = ride.act; ride.act = null; ride.rest = ACTS.rest * rulesOf(ride).rest; ride.events.push({ type: "act over", what, done });
}

/** The first goat, while the aim is taught. It walks along until the phone has held it, first on the left and then on the right. */
export const guide = (ride) => (ride.lesson?.what === "aim" && !ride.asked ? ride.things[0] : null);
/** Somebody is still learning and has not come to a crossing yet: nobody leaves. */
const learns = (ride) => ride.lessons.length > 0 && ride.s < TRUCKS.from;
/** From the sign of a crossing to its end a lesson waits (D-055), and without a signal too, since nobody hears a thank you (D-056). */
export const teaches = (ride) => !ride.asked && hears(ride);
/** One thing after the other, and none goes before it was done (D-045). */
function teach(ride, hands) {
  const now = ride.lesson; if (!teaches(ride)) return;
  if (!now) {
    if (!ride.lessons.length || ride.crash || (ride.learnt -= STEP) > 0) return;
    const what = ride.lessons[0]; ride.lesson = { what, held: 0, age: 0, moved: 0, side: -1 }; ride.events.push({ type: "lesson", what });
    if (what === "thanks") gives(ride);
    return;
  }
  now.age += STEP;
  if (now.what === "aim") aims(ride, now, hands);
  else if (now.what === "thanks") { if (!ride.act) gives(ride); } // a crossing has called it off
  else if (now.what === "brake") { if (ride.braking && (now.held += STEP) >= LEARN.brakes) learnt(ride); }
  else if (now.what === "scream") ride.cheek = VOICE.cheek;
}
/** The first present, which waits until somebody says thank you. */
function gives(ride) { ride.act = { what: "gift", at: 0, from: 0, waits: true }; ride.happened.push({ what: "gift", s: Math.round(ride.s) }); ride.events.push({ type: "act", what: "gift" }); }
function aims(ride, now, hands) {
  const goat = guide(ride), beside = ride.x + now.side * LEARN.beside, there = Math.abs(goat.x - beside) < 1, to = ride.s + (there ? LEARN.ahead + (now.side > 0 ? LEARN.more : 0) : LEARN.round); // on the right it walks farther ahead, or the picture of the phone hides it on a PC
  if (goat.s < ride.s) goat.s = ride.s + 24; // left behind at a crossing
  const onward = clamp(to - goat.s, goat.s > to + 3 ? 0 : 0.5 * ride.v * STEP, (ride.v + 5) * STEP); goat.s += onward; /* too far ahead it waits for you or goes slowly, and never runs back */ const off = beside - goat.x; goat.x += clamp(off - clamp(off, -LEARN.slack, LEARN.slack), -1, 1) * clamp(0.55 * onward, STEP, 5 * STEP); /* not every swing of the bicycle is worth a step, and it changes the side in a wide bow */ goat.fresh = 1; goat.passed = false; // comes over, keeps up, and runs round you to the other side
  now.moved += Math.abs(hands.yaw - (now.yaw ?? hands.yaw)); now.yaw = hands.yaw;
  if (!there || now.moved < LEARN.aims || ride.crash || !isLive(ride) || look(ride, goat, phone(ride)).good < 0.06 || (now.held += STEP) < LEARN.shows) return;
  if (now.side > 0) learnt(ride); else { now.side = 1; now.held = now.moved = 0; ride.events.push({ type: "got", what: "aim" }); }
}
function learnt(ride) { ride.events.push({ type: "learnt", what: ride.lesson.what }); ride.lesson = null; ride.lessons.shift(); ride.learnt = LEARN.rest; ride.rest = Math.max(ride.rest, ACTS.rest); }

/** One button. Somebody has given something: thank you. At any other time: a scream back at the chat, and at the road. */
function voice(ride) {
  if (ride.quiet > 0) return;
  ride.quiet = VOICE.wait; ride.mouth = 0.9; const heard = hears(ride), gift = !heard ? null : ride.act?.what === "gift" ? ride.act : ride.also;
  if (gift) {
    pay(ride, VOICE.thanks * crowd(ride) * (1 - 0.6 * (gift.at / ACTS.gift)), "thanks");
    ride.events.push({ type: "thanks", from: gift.from }); if (gift === ride.also) ride.also = null; else end(ride, true); if (ride.lesson?.what === "thanks") learnt(ride); return;
  }
  if (ride.tape) { mended(ride, false); return; } // "good enough!"
  const cheeky = heard && ride.cheek > 0, pays = isLive(ride) ? VOICE.scream * crowd(ride) * ride.throat * (cheeky ? VOICE.cheeky : 1) : 0;
  pay(ride, pays, "scream"); ride.throat *= VOICE.tires; if (heard) ride.cheek = 0;
  ride.events.push({ type: "scream", cheeky, loud: ride.throat }); if (heard && ride.lesson?.what === "scream") learnt(ride);
  if (ride.crash) return;
  ride.leanTo += (ride.leanTo < 0 ? -1 : 1) * VOICE.wobble;
  for (const thing of ride.things) {
    const ahead = thing.s - ride.s;
    if (thing.passed || ahead < 0 || ahead > VOICE.far) continue;
    if (thing.kind === "sheep" && !thing.runs) { thing.runs = Math.sign(thing.x - bend(thing.s)) || 1; ride.events.push({ type: "runs", kind: "sheep" }); }
    if (thing.kind === "goat" && !thing.runs && !(thing === ride.things[0] && ride.lessons.includes("aim"))) { thing.runs = Math.sign(thing.x - ride.x) || 1; ride.events.push({ type: "runs", kind: "goat" }); } // the goat that is needed for a lesson is deaf
    if (thing.kind === "fan" && !thing.happy) { thing.happy = thing.scared = true; ride.events.push({ type: "runs", kind: "fan" }); }
  }
  leaves(ride, "scared");
  if (ride.act?.what === "scooter") { ride.act.thing.drops = true; ride.events.push({ type: "runs", kind: "scooter" }); end(ride, true); } // sent away, and that is right (D-034)
}

/** Begins an event, if the place is right. Gives back what belongs to it, or null: then it waits a little. */
const BEGIN = {
  gift: (ride) => ({ from: Math.floor(ride.steps / 7) }),
  film: (ride, { thing }) => { const d = thing.s - ride.s; return !thing.passed && !thing.runs && d > 5 && d < 26 ? { thing, kind: thing.kind, held: 0 } : sunHeight(ride.s) < 0.25 && sunHeight(ride.s) > -0.1 ? { kind: "sunset", held: 0 } : null; },
  rider: (ride, { thing }) => { const d = thing.s - ride.s; if (thing.passed || thing.runs || d < 5 || d > 24) return null; thing.jumps = true; return { thing }; },
  coast: (ride) => (ride.v > RIDE.walking && grade(ride.s) < -0.07 ? {} : null),
  fast: (ride) => (grade(ride.s) < -0.07 ? {} : null),
  puddle: (ride, { thing }) => (!thing.passed && thing.s - ride.s > 8 ? { thing } : null),
  eat: (ride, { thing }) => (!thing.passed && !thing.eaten && thing.s - ride.s > 8 ? { thing } : null),
  train: (ride, { thing }) => (thing.s - ride.s > 14 ? { thing, train: null } : null),
  sheep: (ride, { flock }) => (flock[0].s - ride.s > 12 ? { flock } : null),
  rain: () => ({}), still: () => ({}), wind: (ride) => ({ side: ride.steps % 2 ? 1 : -1 }),
  ufo: (ride) => ({ thing: arrives(ride, "ufo", 24, 17 * (ride.steps % 2 ? 1 : -1), { high: 26 }), kind: "ufo", held: 0 }),
  rocket: (ride, { pad = { s: ride.s + 42, side: ride.steps % 2 ? 1 : -1 } }) => ({ thing: arrives(ride, "rocket", pad.s - ride.s, PAD * pad.side, { high: 0 }), kind: "rocket", held: 0 }),
  scooter: (ride) => ({ thing: arrives(ride, "scooter", -15, 0.8, { side: ride.steps % 2 ? 1 : -1, waits: 0 }) }),
  yeti: (ride) => (ride.way === 2 && ride.s < WILD.parted.to - 28 ? { thing: arrives(ride, "yeti", 9, -HEDGE - 2.6, { high: -4 }), kind: "yeti", held: 0 } : null),
  toilet: (ride) => ({ thing: arrives(ride, "hut", 32, 3.4 * (ride.steps % 2 ? 1 : -1)) }),
};
/** Where a hut has room: not in the tunnel, not at a crossing, not at the finish. Elsewhere the belly waits and everything else goes on (K3). */
function hutFits(ride) {
  const { s } = ride, fork = FORKS[ride.fork]; if (!free(ride) || s > LENGTH - 60 || (s > TUNNEL.from - 45 && s < TUNNEL.to)) return false;
  return !fork || (ride.took ? ride.way !== 2 && s < fork.parted.to - 38 : s < fork.from - SIGN.quiet - 6);
}
function arrives(ride, kind, ahead, beside, more = {}) { const s = ride.s + ahead, thing = put(kind, s, middle(ride, s) + beside, more); ride.things.push(thing); return thing; }

const standsAt = (ride, thing) => ride.still > 0 && Math.abs(thing.s - ride.s) < 2.6 && Math.abs(thing.x - ride.x) < 3.6 + ROAD; // from the other side of the road too
const dared = (ride, what) => { pay(ride, ACTS.pays[what] * crowd(ride), "dare"); end(ride, true); };

/** What an event does while it runs, one step at a time. */
const RUN = {
  gift(ride, act) { if (act.waits) act.at = Math.min(act.at, 1); else if (act.at > ACTS.gift) { if (ride.s >= EASY) ride.viewers *= 1 - VOICE.late; end(ride, false); } },
  film(ride, act) { if (act.held >= ACTS.filmFor) dared(ride, "film"); else if (act.at > ACTS.film || act.thing?.runs || (act.thing && act.thing.s < ride.s - 12)) end(ride, false); },
  coast(ride, act) { if (ride.crash) end(ride, false); else if (act.at > ACTS.coast) dared(ride, "coast"); },
  fast(ride, act) { if (ride.v >= ACTS.fastFrom) dared(ride, "fast"); else if (ride.crash || act.at > ACTS.fast) end(ride, false); },
  still(ride, act) { act.held = ride.still; if (ride.still >= ACTS.stillFor) dared(ride, "still"); else if (act.at > ACTS.still) end(ride, false); },
  puddle(ride, act) { if (act.hit) dared(ride, "puddle"); else if (act.thing.passed || act.at > ACTS.puddle) end(ride, false); },
  rain(ride, act) { if (act.at < 0.6 * ACTS.rain) ride.wet = Math.min(5, ride.wet + 1.6 * STEP); else if (ride.wet <= 0 || act.at > ACTS.rain + 4) end(ride, true); },
  rider(ride, act) { if (!ride.rider && (act.thing.passed || act.thing.runs || act.at > ACTS.rider)) end(ride, false); else if (ride.rider && (ride.rider.at += STEP) > 9) leaves(ride, "bored"); },
  wind(ride, act) { const strong = Math.min(1, act.at, ACTS.wind - act.at); if (!ride.crash && ride.v > RIDE.footDown) ride.leanTo += act.side * ACTS.blows * Math.max(0, strong) * STEP; if (act.at > ACTS.wind) { if (act.fell) end(ride, false); else dared(ride, "wind"); } },
  sky(ride, act) { if (act.held >= ACTS.skyFor && !act.got) { act.got = true; pay(ride, ACTS.pays[act.what] * crowd(ride), "dare"); ride.events.push({ type: "got", what: act.what }); } if (act.at > ACTS[act.what]) { act.thing.passed = act.thing.gone = true; end(ride, Boolean(act.got)); } },
  ufo(ride, act) { // comes down, takes a goat, is gone
    const { thing, at } = act; thing.at = at; thing.s += 3.4 * STEP; thing.x += (bend(thing.s) + 17 * Math.sign(thing.x - bend(thing.s)) - thing.x) * STEP;
    thing.high = at < 2 ? 26 - 9.5 * at : at < 8 ? 7 + 0.5 * Math.sin(2 * at) : 7 + 30 * (at - 8) ** 2; RUN.sky(ride, act);
  },
  yeti(ride, act) { // stands up behind the rocks, walks along, and is gone
    const { thing, at } = act, ahead = ride.s + 7 - thing.s; thing.at = at; thing.s += Math.max(0, ride.v + clamp(ahead, -3, 2)) * STEP; thing.x += clamp(second(thing.s) - HEDGE - 2.6 - thing.x, -1, 1) * 3 * STEP;
    thing.high = -4 * (1 - smooth(at / 1.2) * smooth((ACTS.yeti - at) / 1.2)); RUN.sky(ride, act);
  },
  rocket(ride, act) { const { thing, at } = act; thing.at = at; thing.high = at < 2.4 ? 0 : 4.6 * (at - 2.4) ** 2; RUN.sky(ride, act); },
  train(ride, act) { // the lights blink first; the barrier waits until you are near, so that nobody slips through and nobody waits for nothing
    const o = act.thing, ahead = o.s - ride.s; o.blinks = true;
    if (o.passed) { o.blinks = false; o.down = 0; end(ride, true); return; } // somebody was through before it closed
    if (act.closing === undefined) { if (ahead < Math.max(9, TRAIN.warns * ride.v)) { act.closing = 0; ride.events.push({ type: "barrier" }); } return; }
    act.closing += STEP;
    if (!act.leaves) o.down = Math.min(1, act.closing / TRAIN.closes);
    if (!act.train && act.closing > TRAIN.closes + TRAIN.comes) { act.train = arrives(ride, "train", ahead + TRAIN.track, 0, { goes: ride.steps % 2 ? 1 : -1 }); act.train.x = bend(act.train.s) - act.train.goes * TRAIN.from; ride.events.push({ type: "train" }); }
    if (act.train && !act.leaves) { act.train.x += act.train.goes * TRAIN.speed * STEP; if ((act.train.x - bend(act.train.s)) * act.train.goes > TRAIN.from + TRAIN.cars * TRAIN.long) { act.train.passed = act.train.gone = true; act.leaves = act.at; } }
    if (act.leaves) { o.down = Math.max(0, o.down - STEP / 0.8); if (o.down <= 0) { o.blinks = false; if (act.fell) end(ride, false); else dared(ride, "train"); } }
  },
  sheep(ride, act) { if (act.flock.every((o) => o.passed || o.runs || (o.x - bend(o.s)) * o.goes > 3) || act.at > ACTS.sheep) { if (act.fell) end(ride, false); else dared(ride, "sheep"); } },
  scooter(ride, act) { // comes up from behind and wants to be seen; whoever does not film it is overtaken and waved at (D-034)
    const o = act.thing, behind = ride.s - o.s;
    if (behind < 3.2) o.waits += STEP; else if (o.waits === 0 && behind < 9 && !o.rang) { o.rang = true; ride.events.push({ type: "rings" }); }
    if (o.seen > ACTS.scooterFor) { o.happy = true; ride.events.push({ type: "selfie" }); dared(ride, "scooter"); }
    else if (o.waits > ACTS.scooterWaits) { o.happy = true; ride.events.push({ type: "waves" }); end(ride, false); }
    else if (act.at > ACTS.scooter) { o.drops = true; end(ride, false); }
  },
  eat(ride, act) { act.held = act.thing.bites ?? 0; if (act.thing.eaten) dared(ride, "eat"); else if (act.thing.s < ride.s - 3 || act.at > ACTS.eat) end(ride, false); },
  toilet(ride, act) {
    if (standsAt(ride, act.thing) || ride.away > 0) { if (ride.away <= 0) ride.events.push({ type: "away" }); act.held = (act.held ?? 0) + STEP; ride.away = 0.1; act.thing.busy = true; if (act.held >= ACTS.toiletFor) { ride.away = 0; act.thing.busy = false; dared(ride, "toilet"); } }
    else if (act.thing.s < ride.s - 3 || act.at > ACTS.toilet) { ride.viewers *= 1 - ACTS.missed; ride.events.push({ type: "cloud" }); end(ride, false); }
  },
};

/** Once in a ride, when it is nearly over: a viewer throws a full bank, and brings some friends. */
function rescue(ride) {
  if (ride.rescued !== null || ride.s < EASY || ride.crash) return;
  const why = ride.viewers < RESCUE.below ? "viewers" : ride.battery < RESCUE.power ? "power" : ride.cracks >= NO_MORE - 1 ? "phone" : null;
  if (!why || filmed(ride) - ride.showed < RESCUE.shown) return;
  ride.rescued = Math.round(ride.s); ride.battery = Math.min(BATTERY.banks, ride.battery + 1); ride.flat = false; ride.owed += RESCUE.viewers; ride.events.push({ type: "rescue", why, from: Math.floor(ride.steps / 7) });
}

/** On the hardest level somebody gives something while something else goes on, every second time (D-051). */
function besides(ride) {
  const { act, also } = ride;
  if (also) { if (hears(ride) && (also.at += STEP) > ACTS.gift) { ride.also = null; ride.viewers *= 1 - VOICE.late; ride.events.push({ type: "act over", what: "gift", done: false, also: true }); } return; }
  if (!rulesOf(ride).double || !act || act.double !== undefined || act.at < 1.5 || !hears(ride) || ["gift", "yeti"].includes(act.what) || (ride.asked && !ride.took)) return;
  act.double = ride.happened.length % 2 === 0; if (act.double) { ride.also = { what: "gift", at: 0, from: Math.floor(ride.steps / 7) }; ride.events.push({ type: "act", what: "gift", also: true, from: ride.also.from }); }
}

function happen(ride) {
  ride.quiet = Math.max(0, ride.quiet - STEP); ride.mouth = Math.max(0, ride.mouth - STEP); ride.throat = Math.min(1, ride.throat + VOICE.rests * STEP);
  if (hears(ride)) ride.cheek = Math.max(0, ride.cheek - STEP); ride.away = Math.max(0, ride.away - STEP);
  if (ride.belly !== null && ride.belly > 0) ride.belly = Math.max(0, ride.belly - STEP);
  for (const o of ride.things) if (o.kind === "scooter" && !o.gone) chase(ride, o);
  const asked = ride.act?.what === "eat" ? ride.act.thing : null, bowl = ride.still > 0 && !ride.crash && [asked, ...ride.things].find((o) => o?.kind === "soup" && !o.eaten && !o.gone && standsAt(ride, o)); // the bowl that was asked for comes first
  if (bowl) { // whoever stops at a bowl eats
    bowl.bites = (bowl.bites ?? 0) + STEP;
    if (bowl.bites >= ACTS.eatFor) { bowl.eaten = true; ride.belly ??= ACTS.growls; if (ride.act?.what !== "eat") pay(ride, 0.5 * ACTS.pays.eat * crowd(ride), "dare"); ride.events.push({ type: "ate" }); }
  }
  rescue(ride); besides(ride); const { act } = ride, live = isLive(ride);
  if (act) { if (act.what !== "gift" || hears(ride)) act.at += STEP; RUN[act.what](ride, act); return; }
  if ((ride.rest -= STEP) > 0 || ride.lesson || ride.lessons.length || ride.tape) return; // time to breathe, and nothing new while there is something to learn
  const next = ride.belly === 0 && hutFits(ride) ? { what: "toilet", s: ride.s } : ride.acts[0];
  if (next && ride.s >= next.s && !ride.crash && (next.what === "yeti" || (live && free(ride)))) {
    const { what } = next, late = ride.s - next.s, more = BEGIN[what](ride, next);
    if (more) { ride.act = { what, at: 0, ...more }; ride.happened.push({ what, kind: more.kind, s: Math.round(ride.s) }); ride.events.push({ type: "act", what, kind: more.kind }); }
    if (what === "toilet") ride.belly = -1; else if (more || late > 22) ride.acts.shift();
    if (!more && late > 22) ride.acts.unshift({ s: ride.s, what: "gift" }); // came too late for it: somebody gives something
  }
  if (!ride.act && live && !ride.crash && ride.cheek <= 0 && time(ride) > ride.nextCheek && (!next || next.s - ride.s > 12)) {
    ride.cheek = VOICE.cheek; ride.nextCheek = time(ride) + 10 + (ride.steps % 5); ride.events.push({ type: "cheek" });
  }
}

/** The trucks: one after the other from the sign on, so that whoever chooses has seen them; no more once somebody took the other way. Beside the path each pushes with its wind and then pulls along; whoever is in its lane lands in the ditch, and nobody is run over (D-052). */
function traffic(ride) {
  const lies = ride.crash || ride.tape, { s } = ride;
  if (FORKS[ride.fork] === TRUCKS && ride.asked && ride.took !== 1 && s < TRUCKS.parted.to - 12 && !lies && (ride.truck -= STEP) <= 0) {
    ride.truck = TRUCK.every + (ride.trucks % 2); const from = Math.max(s - TRUCK.from, TRUCKS.from - 12); ride.things.push(put("truck", from, laneOf(from), { v: TRUCK.speed, load: ride.trucks })); ride.trucks += 1;
  }
  if (!ride.trucks || s > TRUCKS.to + 80) return;
  for (const o of ride.things) {
    if (o.kind !== "truck" || o.gone) continue;
    const gap = s - o.s - TRUCK.long / 2, waits = lies && gap > 0 && ride.x < pathOf(s) - TRUCK.half; // somebody lies there
    o.v = clamp(waits ? Math.min(o.v, 1.6 * Math.max(0, gap - 4)) : o.v + 6 * STEP, 0, TRUCK.speed); o.s += (o.v / Math.hypot(1, laneTo(o.s))) * STEP; o.x = laneOf(o.s);
    if (o.s > s + 75 || o.s < s - 70 || o.s > TRUCKS.to + 20) { o.gone = o.passed = true; continue; }
    const ahead = o.s - s, beside = ride.x - laneOf(s); /* where the rider is, since the road may slant */ if (!o.honked && ahead > -TRUCK.honks && ahead < 0) { o.honked = true; ride.events.push({ type: "honk" }); }
    if (lies || Math.abs(beside) > 4.5) continue;
    if (Math.abs(ahead) < TRUCK.long / 2 + 0.4 && Math.abs(beside) < TRUCK.wide + 0.3) { if (ride.v > RIDE.walking) fall(ride, "truck"); else ride.x += 2.5 * STEP; continue; }
    if (ahead < 0 && ahead > -TRUCK.long / 2 - 3) ride.leanTo += TRUCK.blows * STEP;
    else if (ahead >= 0 && ahead < TRUCK.long / 2 + TRUCK.draft) { ride.leanTo -= 0.8 * TRUCK.blows * STEP; ride.v += TRUCK.pulls * Math.max(0, 1 - ride.v / TRUCK.speed) * STEP; }
  }
}

/** The scooter: comes up, keeps close, then overtakes or falls back. */
function chase(ride, o) {
  const behind = ride.s - o.s; o.v ??= ride.v + 2;
  const want = o.drops ? Math.max(0, ride.v - 4) : o.happy ? ride.v + 4.5 : behind > 2.3 ? ride.v + Math.min(3.2, 0.9 * (behind - 2)) : ride.v - 0.6;
  o.v += clamp(want - o.v, -9 * STEP, 9 * STEP); o.v = Math.max(0, o.v); o.s += o.v * STEP;
  const to = o.happy ? middle(ride, o.s) + 1.9 * o.side : behind > 4 ? middle(ride, o.s) : ride.x + 0.9 * o.side; o.x += clamp(to - o.x, -1, 1) * 2.4 * STEP;
  if (o.s < ride.s - 32 || o.s > ride.s + 45) o.gone = o.passed = true;
}

function gust(ride) { // smooth chance: a new number ten times a second
  if (ride.steps % 12 === 0) {
    ride.noise = (Math.imul(ride.noise, 1664525) + 1013904223) >>> 0;
    ride.wind = 0.8 * ride.wind + 0.2 * ((ride.noise >>> 8) / 8388608 - 1) * 3.2;
  }
  return ride.wind;
}

function roll(ride) {
  parts(ride); const grass = Math.abs(ride.x - middle(ride, ride.s)) > ROAD, r = RIDE;
  ride.v += (-r.drag * ride.v - r.slope * 9.8 * grade(ride.s) - (grass ? r.grass * ride.v : 0)) * STEP;
  if (ride.braking) { ride.v = Math.max(0, ride.v - r.brake * STEP); if (ride.v > r.footDown) ride.leanTo += r.brakeLean * ride.lean * STEP; }
  ride.v = clamp(ride.v, 0, 14);
  const pull = ride.v < r.fallsBelow ? r.fallsBy * (1 - ride.v / r.fallsBelow) : -Math.min(r.rightsMost, r.rightsBy * (ride.v - r.fallsBelow));
  ride.swayTo += (-9 * ride.sway - 0.7 * ride.swayTo - 1.6 * ride.leanTo) * STEP; // the load follows late
  ride.sway += ride.swayTo * STEP;
  if (ride.v < r.footDown) { ride.lean *= 0.97; ride.leanTo *= 0.9; } // a foot on the ground
  else {
    ride.leanTo += (pull * ride.lean - r.damping * ride.leanTo + r.load * (ride.rider ? 1.7 : 1) * ride.sway + gust(ride) * (grass ? 1.8 : 0.7)) * STEP;
    ride.lean += ride.leanTo * STEP;
    if (ride.s < EASY && Math.abs(ride.lean) > 0.6) { ride.lean = 0.6 * Math.sign(ride.lean); ride.leanTo *= 0.5; } // training wheels
  }
  const before = ride.s; ride.s += ride.v * STEP;
  if (held(ride, before)) { if (ride.v > r.walking) { fall(ride, "barrier"); return; } ride.v = 0; }
  ride.x += ride.v * (Math.sin(r.leanTurns * ride.lean) + r.follows * alongTo(ride, ride.s)) * STEP; const [left, right] = edges(ride);
  if (Math.abs(ride.lean) > r.falls) fall(ride, "balance");
  else if (ride.x < left || ride.x > right) {
    if (ride.v > r.walking) fall(ride, "hedge"); else ride.x = clamp(ride.x, left, right);
  }
}

const ALOOF = ["scooter", "ufo", "rocket", "train", "yeti", "truck", "band"]; // nobody runs into these here
/** The middle of the road that a thing belongs to. */
export const roadOf = (thing) => (thing.road === 2 ? second(thing.s) : bend(thing.s));
function meet(ride) {
  for (const thing of ride.things) {
    const ahead = thing.s - ride.s, early = thing.walks && thing.kind === "goat" && thing.s % 3 < 1 ? 25 : 15; if (thing.gone || (!thing.runs && !thing.goes && (ahead > early || (thing.passed && ahead <= 0))) || ALOOF.includes(thing.kind)) continue; // most of them are far away or long past
    const middleOf = roadOf(thing), beside = thing.x - ride.x;
    if (thing.goes && !thing.runs && (thing.walks ||= ride.act?.what === "sheep" && ahead < Math.max(9, 3.2 * ride.v)) && (thing.x - bend(thing.s)) * thing.goes < HEDGE - 1.2) thing.x += thing.goes * 1.7 * STEP; // sheep go, whatever comes, but never unannounced
    if (ahead > 0 && ahead < early) { // every third goat sets out so early that it is across before you are there, and you see what it does then
      if (thing.jumps && !thing.runs) { const off = ride.x - thing.x; thing.x += clamp(off - clamp(off, -0.9, 0.9), -1, 1) * 2.4 * STEP; } // wants to ride along, and does not follow every swing
      if (thing.walks && !thing.goes && !thing.runs && !thing.jumps) { const off = middleOf + 3.1 * (thing.way ??= Math.sign(middleOf - thing.x)) - thing.x; thing.x += clamp(off, -1.25 * STEP, 1.25 * STEP); thing.there ||= Math.abs(off) < 0.01; } // across, and there it stays
      if (thing.kind === "fan" && (thing.s > EASY || thing.happy) && Math.abs(beside) < 7) { // steps in front of you, until the phone has seen them; not through the rocks between two roads
        const to = thing.happy ? middleOf + 3.2 * (thing.x < middleOf ? -1 : 1) : ride.x;
        thing.x += clamp(to - thing.x, -1, 1) * (thing.happy ? 2.6 : thing.road === 2 ? 1.2 : 0.75) * STEP;
      }
    }
    if (thing.runs && Math.abs(thing.x - middleOf) < HEDGE - 0.4) thing.x += thing.runs * 4.5 * STEP;
    if (thing.passed || ahead > 0.35) continue;
    thing.passed = true;
    if (thing.jumps && !thing.runs && !ride.crash && Math.abs(beside) < 1.6) { ride.rider = { at: 0, fresh: 1 }; thing.on = true; ride.events.push({ type: "rider" }); continue; }
    if (thing.road !== 2 && ride.way === 2 && inFork(ride.s)) continue; // lies on the other road
    if (thing.kind === "rails") ride.leanTo += (ride.lean < 0 ? -1 : 1) * 0.12 * ride.v; // the rails shake
    if ((thing.kind === "goat" && Math.abs(beside) < 0.7) || (thing.kind === "sheep" && Math.abs(beside) < 0.6) || (thing.kind === "fan" && Math.abs(beside) < 0.65)) {
      if (ride.v > RIDE.walking && !(thing.kind === "fan" && ride.s < EASY)) fall(ride, thing.kind);
      else { ride.v *= 0.3; ride.events.push({ type: "nudge", kind: thing.kind }); }
    }
    if (thing.kind === "hole" && Math.abs(beside) < 0.45) {
      ride.events.push({ type: "bump" });
      ride.leanTo += (ride.lean < 0 ? -1 : 1) * 0.55 * ride.v; ride.v *= 0.7;
      if (ride.v > 3.3) fall(ride, "hole");
    }
    if (thing.kind === "puddle" && Math.abs(beside) < 1.1) { ride.wet = 5; if (ride.act?.what === "puddle") ride.act.hit = ride.act.thing === thing; ride.leanTo += 0.5 * Math.sign(ride.lean || 1); ride.events.push({ type: "splash" }); }
  }
}

const SEEN = (12 * Math.max(...Object.values(SIZE))) / LENS.y; // metres: nothing is seen from farther away
function stream(ride) {
  const live = isLive(ride); dish(ride);
  ride.battery = clamp(ride.battery + (Math.max(0, ride.v - BATTERY.chargesAbove) * BATTERY.charge - BATTERY.drain) * STEP, 0, BATTERY.banks);
  if (ride.battery <= 0) ride.flat = true; else if (ride.battery >= BATTERY.wakes) ride.flat = false;
  if (live !== isLive(ride)) ride.events.push({ type: "dead air" });
  for (const kind of KINDS) ride.fresh[kind] = Math.min(1, ride.fresh[kind] + STREAM.freshAgain * STEP);
  let gain = 0, best = null, spot = null, bestPays = 0.15, shown = ride.crash ? 1 : 0;
  if (ride.crash) {
    gain = live ? ride.crash.pays / ride.crash.seconds : 0; ride.filmed.crash += gain * STEP;
    if (gain > 0) best = "crash";
  } else {
    const camera = phone(ride);
    const rider = ride.rider && riderThing(ride);
    for (const thing of [...ride.things, { kind: "sunset", fresh: 1 }, ...(rider ? [rider] : []), ...(ride.tape?.winds > 0 ? [tapeThing(ride)] : [])]) {
      if (Math.abs(thing.s - ride.s) > SEEN) continue; // the sun has no place on the road, so it stays
      if (!(thing.kind in VALUE) || thing.runs || thing.on || thing.gone) continue;
      if (thing.s !== undefined && Math.abs(thing.s - ride.s) > 12 * SIZE[thing.kind] / LENS.y) continue; // too small in any picture, so not worth the sums
      const seen = look(ride, thing, camera), { good } = seen;
      if (thing.kind === "fan" && good > 0.2 && !thing.happy && (thing.seen += STEP) > 0.55) { thing.happy = true; ride.events.push({ type: "selfie" }); }
      if (!good || !live) continue;
      if (thing.kind === "scooter" && good > 0.12) thing.seen += STEP;
      if (ride.act?.kind && good > 0.06 && (ride.act.thing ? ride.act.thing === thing : thing.kind === ride.act.kind)) ride.act.held += STEP;
      const pays = PHONES[phoneOf(ride)].pays * VALUE[thing.kind] * (thing.kind === "truck" && ride.way !== 2 ? TRUCK.aside : 1) * good * thing.fresh * ride.fresh[thing.kind] * (1 - 0.5 * Math.min(1, ride.wet / 2.5)) * reach(ride);
      const brings = pays * (thing === guide(ride) ? LEARN.pays : 1); gain += brings; ride.filmed[thing.kind] += brings * STEP; shown = Math.max(shown, good * thing.fresh * ride.fresh[thing.kind]);
      thing.fresh = Math.max(0, thing.fresh - (good / STREAM.wearsOut) * STEP);
      if (rider && thing === rider) ride.rider.fresh = thing.fresh; if (thing.kind === "tape") ride.tape.fresh = thing.fresh;
      ride.fresh[thing.kind] = Math.max(0.1, ride.fresh[thing.kind] - (good / STREAM.wearsOut) * STREAM.again * STEP);
      if (pays > bestPays) { bestPays = pays; best = thing.kind; spot = seen; }
    }
  }
  if (best !== ride.inPicture) { ride.inPicture = best; if (best) ride.events.push({ type: "picture", kind: best }); }
  ride.spot = spot; // where in the picture it is and how large: the album zooms in on it
  ride.interest = clamp(ride.interest + (shown > STREAM.shown ? 0.45 : -0.07) * STEP, 0, 1);
  ride.shows = gain; // what the picture alone brings
  const paid = ride.owed * Math.min(1, 3 * STEP); ride.owed -= paid; gain += paid / STEP;
  ride.gain = gain;
  const { leaves: go, bored } = rulesOf(ride), hard = smooth((ride.s - EASY) / 220); // a harder level does not bite before somebody is under way
  ride.viewers += (gain - (STREAM.leak + STREAM.leakPer * ride.viewers) * (ride.s < EASY || learns(ride) || ride.steps < ride.stays ? 0 : 1 + (go - 1) * hard) * (signal(ride.s) > 0.2 ? 1 : STREAM.dark) * (1 + STREAM.bored * (1 + (bored - 1) * hard) * (0.5 - ride.interest)) * (1 + STREAM.tires * (ride.s / LENGTH))) * STEP; // nobody leaves while you learn, nor in the first seconds of a new stream; tired by the road and not by the clock, so that a slow rider is not punished twice
  ride.most = Math.max(ride.most, ride.viewers);
}

export const score = (ride) => Math.round(ride.most + (ride.over === "arrived" ? ride.viewers : 0));

/** One step. hands: { pushes: [-1 left | 1 right, ...], yaw, pitch, voice }, the aim in radians from straight ahead. */
/** What the phone has brought in by being pointed at something; a fall and its repair film themselves. */
export const filmed = (ride) => Object.entries(ride.filmed).reduce((sum, [kind, n]) => sum + (["crash", "tape"].includes(kind) ? 0 : n), 0);
/** At a flag the ride is copied as it is, for a new stream from here (D-047); after a fall not before the bicycle rolls again. The hardest level has none. */
function checks(ride) {
  if (!rulesOf(ride).flags || !(ride.s >= FLAGS[ride.flag]) || ride.crash || ride.tape) return;
  ride.flag += 1; ride.saved = null; ride.saved = structuredClone({ ...ride, events: [] }); ride.events.push({ type: "flag", n: ride.flag });
}
/** A new stream from the last flag: what somebody had there, but enough of it to go on. Falls and the best moment were seen, so they stay. Who comes to a new stream is not bored yet, and may help once more, but only whoever films something from here on. */
export function goOn({ saved, again, falls, most }) {
  const ride = structuredClone(saved), middleOf = lineOf(ride, ride.s), { keeps, least } = rulesOf(ride);
  return Object.assign(ride, {
    saved, again: again + 1, falls: structuredClone(falls), most, viewers: Math.max(least, keeps * ride.viewers), battery: Math.max(1, ride.battery), flat: false, cracks: Math.min(ride.cracks, NO_MORE - CRASH.each), swap: 0, interest: Math.max(0.5, ride.interest), rescued: null, showed: filmed(ride), stays: ride.steps + STREAM.stay / STEP,
    x: middleOf + clamp(ride.x - middleOf, -1.5, 1.5), v: Math.max(2.2, ride.v), lean: 0, leanTo: 0, sway: 0, swayTo: 0, wet: 0, safe: 2 * CRASH.safe,
  });
}

export function step(ride, hands) {
  if (ride.over) return;
  ride.sincePush += STEP; ride.sinceSide[0] += STEP; ride.sinceSide[1] += STEP;
  for (const side of hands.pushes) push(ride, side);
  ride.sinceBrake = ride.braking ? 0 : ride.sinceBrake + STEP;
  if (hands.brake && ride.sinceBrake > 0.4 && ride.v > 2 && !ride.crash) ride.events.push({ type: "brake", v: ride.v });
  ride.braking = Boolean(hands.brake) && !ride.crash; ride.still = ride.v < RIDE.stands && !ride.crash ? ride.still + STEP : 0;
  if (hands.voice) voice(ride);
  const turn = AIM.speed * STEP, aimed = [ride.yaw, ride.pitch], to = ride.tape ? { yaw: ride.yaw < 0 ? -AIM.yaw : AIM.yaw, pitch: aimAt(ride, thingPoint(tapeThing(ride))).pitch } : hands; // the phone films the tape by itself, over the shoulder where it is already (D-048)
  ride.yaw += clamp(clamp(to.yaw, -AIM.yaw, AIM.yaw) - ride.yaw, -turn, turn);
  ride.pitch += clamp(clamp(to.pitch, -AIM.down, AIM.up) - ride.pitch, -turn, turn);
  ride.wet = Math.max(0, ride.wet - 0.5 * STEP - 0.8 * (Math.abs(ride.yaw - aimed[0]) + Math.abs(ride.pitch - aimed[1]))); // drops fly off a phone that moves
  if (ride.crash) {
    const before = ride.s; ride.crash.at += STEP; if (ride.crash.cause === "truck") ride.x += clamp(pathOf(ride.s) + 1 - ride.x, -4 * STEP, 4 * STEP); /* into the ditch */ ride.s += ride.crash.v * 0.35 * Math.max(0, 1 - ride.crash.at / 1.5) * STEP; held(ride, before);
    if (ride.crash.at >= ride.crash.seconds) {
      ride.crash = null; ride.v = 2.2; ride.lean = ride.leanTo = ride.sway = ride.swayTo = 0; ride.safe = CRASH.safe;
      const line = lineOf(ride, ride.s), room = Math.abs(line - middle(ride, ride.s)) > 0.5 ? 0.4 : 1; ride.x = line + clamp(ride.x - line, -room, room); // on the path, where there is one
      ride.loose = null; if (ride.s >= EASY && ride.cracks < NO_MORE) { ride.tape = { turns: 0, last: 0, winds: 0, fresh: TAPE.old ** ride.repairs.length }; ride.v = 0; ride.events.push({ type: "tape" }); }
      if (ride.cracks >= NO_MORE) ride.over = "cracked"; else if (ride.swap > 0) ride.events.push({ type: "phone", n: phoneOf(ride) });
    }
  } else if (ride.tape) { // the bicycle stands, and nothing can throw it over
    ride.tape.winds = Math.max(0, ride.tape.winds - STEP); ride.swap = Math.max(0, ride.swap - STEP); ride.v = 0;
  } else {
    if (ride.loose !== null && ride.s >= ride.loose) comesOff(ride);
    ride.safe = Math.max(0, ride.safe - STEP); ride.swap = Math.max(0, ride.swap - STEP);
    roll(ride); meet(ride);
  }
  traffic(ride); teach(ride, hands); happen(ride);
  stream(ride);
  ride.steps += 1; checks(ride);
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

