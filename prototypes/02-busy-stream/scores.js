// The ten best rides of this device, its album, and how often it rode which road, in the browser's own store. Nothing is sent. A browser that forbids the store plays on without.
const KEY = "stream-ride.scores.4", LEVEL = "stream-ride.level", LANGUAGE = "stream-ride.language", DRAWING = "stream-ride.drawing", QUIET = "stream-ride.quiet", TAUGHT = "stream-ride.taught", ALBUM = "stream-ride.album.1", MOST = 10, ROADS = 60; // so many roads are remembered, the last ones
const DAY = 86_400_000, FIRST = 20_000; // milliseconds; the first number that is a day and no road drawn by chance
/** Today's road is the number of the day, counted at Greenwich: it changes for everybody at the same moment (D-043). */
export const today = (now = Date.now()) => Math.floor(now / DAY);
/** The day a road belongs to, at noon, or null for a road that somebody drew by chance. */
export const dayOf = (road) => (road >= FIRST && road < DRAWN ? (road + 0.5) * DAY : null);
/** Roads drawn by chance begin here, two hundred years behind the days. */
export const DRAWN = 100_000;
const NUMBERS = ["score", "viewers", "metres", "falls", "at"];
const good = (ride) => ride !== null && typeof ride === "object" && NUMBERS.every((key) => Number.isFinite(ride[key]));
const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/** Each level has its own list (D-051). */
export function readScores(from = store(), level = "easy") {
  try {
    const all = JSON.parse(from.getItem(`${KEY}.${level}`));
    const roads = Array.isArray(all.roads) ? all.roads.filter((road) => Array.isArray(road) && road.length === 3 && road.every(Number.isFinite)).slice(-ROADS) : [];
    return { rides: Math.max(0, Math.floor(Number(all.rides) || 0)), best: all.best.filter(good).slice(0, MOST), roads };
  } catch { return { rides: 0, best: [], roads: [] }; } // nothing yet, or somebody wrote something else there
}

/** Adds a ride. place: 0 for the best ever, -1 when it is not among the ten. tries, before: how often this device rode this road, and its best there until now. last: what this gave back for the same ride before its new stream; that entry goes, and it is no new try. */
export function addScore(ride, into = store(), last = null) {
  const { level = "easy" } = ride, { rides, best, roads } = readScores(into, level), [, times = 0, top = 0] = roads.find(([road]) => road === ride.road) ?? [], tries = last ? last.tries : times + 1, before = last ? last.before : top, kept = { ...Object.fromEntries(NUMBERS.map((key) => [key, ride[key]])), again: ride.again ?? 0 };
  const list = [...best.filter((r) => r.at !== last?.at), kept].sort((a, b) => b.score - a.score || a.at - b.at).slice(0, MOST), all = { rides: rides + (last ? 0 : 1), best: list, roads: [...roads.filter(([road]) => road !== ride.road), [ride.road, tries, Math.max(top, ride.score)]].slice(-ROADS) };
  let saved = true; try { into.setItem(`${KEY}.${level}`, JSON.stringify(all)); } catch { saved = false; }
  return { ...all, place: list.indexOf(kept), at: ride.at, tries, before, saved };
}
/** The best picture of each kind that this device has seen (D-033): { kind: { brought, picture } }, the picture a small JPEG as text. */
export function readAlbum(kinds, from = store()) {
  try {
    const all = JSON.parse(from.getItem(ALBUM));
    return Object.fromEntries(kinds.filter((kind) => Number.isFinite(all[kind]?.brought) && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(all[kind].picture)).map((kind) => [kind, { brought: all[kind].brought, picture: all[kind].picture }]));
  } catch { return {}; } // nothing yet, or somebody wrote something else there
}

/** Adds the pictures of a ride. fresh: the kinds that had an empty frame before. A full store keeps the album it has. */
export function addPictures(taken, kinds, into = store()) {
  const before = readAlbum(kinds, into), better = taken.filter(({ kind, brought }) => kinds.includes(kind) && brought > (before[kind]?.brought ?? 0));
  const album = { ...before, ...Object.fromEntries(better.map(({ kind, brought, picture }) => [kind, { brought, picture }])) }, fresh = better.map(({ kind }) => kind).filter((kind) => !before[kind]);
  let saved = true; if (better.length) try { into.setItem(ALBUM, JSON.stringify(album)); } catch { saved = false; }
  return { album, fresh, saved };
}
export const savedLanguage = (from = store()) => { try { return from.getItem(LANGUAGE); } catch { return null; } };
export const saveLanguage = (language, into = store()) => { try { into.setItem(LANGUAGE, language); } catch { /* asks again next time */ } };
/** The level somebody rode last, or null. */
export const savedLevel = (from = store()) => { try { return from.getItem(LEVEL); } catch { return null; } };
export const saveLevel = (level, into = store()) => { try { into.setItem(LEVEL, level); } catch { /* chooses again next time */ } };
/** How much is drawn: auto, low or high (D-058). And whether there is sound. */
export const savedDrawing = (from = store()) => { try { return from.getItem(DRAWING); } catch { return null; } };
export const saveDrawing = (drawing, into = store()) => { try { into.setItem(DRAWING, drawing); } catch { /* chooses again next time */ } };
export const savedQuiet = (from = store()) => { try { return from.getItem(QUIET) === "yes"; } catch { return false; } };
export const saveQuiet = (quiet, into = store()) => { try { into.setItem(QUIET, quiet ? "yes" : "no"); } catch { /* chooses again next time */ } };
/** Whether somebody has learnt the five things on this device (D-045). */
export const wasTaught = (from = store()) => { try { return from.getItem(TAUGHT) === "yes"; } catch { return false; } };
export const saveTaught = (into = store()) => { try { into.setItem(TAUGHT, "yes"); } catch { /* learns it again next time */ } };
