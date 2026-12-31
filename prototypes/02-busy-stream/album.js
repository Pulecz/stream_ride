// The best pictures the phone took in this ride: one of each kind. What stays after the ride is in scores.js.
import { time } from "./rules.js";

/** The part of the phone's picture that is kept: what is far away is brought nearer, what fills the picture stays as it is. */
export function crop(spot, x, y, w, h) {
  const zoom = Math.min(ZOOM.most, Math.max(1, ZOOM.fills / (spot?.size ?? 1))), wide = w / zoom, high = h / zoom, inside = (v, most) => Math.min(most, Math.max(0, v));
  return [x + inside((w * ((spot?.u ?? 0) + 1) - wide) / 2, w - wide), y + inside((h * (1 - (spot?.w ?? 0)) - high) / 2, h - high), wide, high];
}
const ZOOM = { most: 2.2, fills: 0.5 };

const framed = (ride) => ride.spot?.good ?? ride.shows; // how well it is in the picture, whether it is new or not

export function makeAlbum(wide = 320, high = 201) {
  let kept = new Map(), shot = null, last = -1, was = 0;
  const close = () => { if (shot?.canvas && shot.brought > (kept.get(shot.kind)?.brought ?? 1)) kept.set(shot.kind, shot); shot = null; };
  return {
    clear() { kept = new Map(); shot = null; last = -1; was = 0; },
    /** A new stream from a flag: the clock of the ride goes back, the pictures stay. */
    goOn(ride) { close(); last = -1; was = time(ride); },
    /** Every frame, before drawing: is this a picture worth keeping? */
    wants(ride, now) {
      const at = time(ride), seconds = at - was; was = at; // the time of the ride, not of the screen
      if (ride.inPicture !== (shot?.kind ?? null)) { close(); if (ride.inPicture) shot = { kind: ride.inPicture, brought: 0, best: 0, canvas: null }; }
      if (!shot) return false;
      shot.brought += ride.shows * seconds;
      return framed(ride) > 1.05 * shot.best && now - last > 0.12;
    },
    /** Right after drawing, in the same frame: the canvas is empty later. */
    take(ride, from, x, y, w, h, now) {
      shot.canvas ??= Object.assign(document.createElement("canvas"), { width: wide, height: high });
      shot.canvas.getContext("2d").drawImage(from, ...crop(ride.spot, x, y, w, h), 0, 0, wide, high); shot.best = framed(ride); last = now;
    },
    /** All of them, the one that brought the most viewers first. */
    taken() { close(); return [...kept.values()].sort((a, b) => b.brought - a.brought); },
  };
}

