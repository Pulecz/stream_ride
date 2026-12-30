// The ten best rides of this device, its album, and what the last ride had on its road, in the browser's own store. Nothing is sent. A browser that forbids the store plays on without.
const KEY = "stream-ride.scores.2", LANGUAGE = "stream-ride.language", LAST = "stream-ride.last", TAUGHT = "stream-ride.taught", ALBUM = "stream-ride.album.1", MOST = 10;
const NUMBERS = ["score", "viewers", "metres", "falls", "at"];
const good = (ride) => ride !== null && typeof ride === "object" && NUMBERS.every((key) => Number.isFinite(ride[key]));
const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

export function readScores(from = store()) {
  try {
    const all = JSON.parse(from.getItem(KEY));
    return { rides: Math.max(0, Math.floor(Number(all.rides) || 0)), best: all.best.filter(good).slice(0, MOST) };
  } catch { return { rides: 0, best: [] }; } // nothing yet, or somebody wrote something else there
}

/** Adds a ride. place: 0 for the best ever, -1 when it is not among the ten. */
export function addScore(ride, into = store()) {
  const { rides, best } = readScores(into), kept = Object.fromEntries(NUMBERS.map((key) => [key, ride[key]]));
  const list = [...best, kept].sort((a, b) => b.score - a.score || a.at - b.at).slice(0, MOST), all = { rides: rides + 1, best: list };
  let saved = true; try { into.setItem(KEY, JSON.stringify(all)); } catch { saved = false; }
  return { ...all, place: list.indexOf(kept), saved };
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
/** Whether somebody has learnt the five things on this device (D-045). */
export const wasTaught = (from = store()) => { try { return from.getItem(TAUGHT) === "yes"; } catch { return false; } };
export const saveTaught = (into = store()) => { try { into.setItem(TAUGHT, "yes"); } catch { /* learns it again next time */ } };
/** What the ride before had, so that the next one brings something else (D-027). */
export const lastRide = (from = store()) => { try { const list = JSON.parse(from.getItem(LAST)); return Array.isArray(list) ? list.filter((what) => typeof what === "string").slice(0, 20) : []; } catch { return []; } };
export const saveLastRide = (list, into = store()) => { try { into.setItem(LAST, JSON.stringify(list)); } catch { /* then the next road is drawn from everything */ } };
