// The best pictures the phone took: one of each kind, the four that brought the most viewers. They stay in this page.
import { time } from "./rules.js";

export function makeAlbum(most = 4, wide = 320, high = 201) {
  let kept = new Map(), shot = null, last = -1, was = 0;
  const close = () => { if (shot?.canvas && shot.brought > (kept.get(shot.kind)?.brought ?? 1)) kept.set(shot.kind, shot); shot = null; };
  return {
    clear() { kept = new Map(); shot = null; last = -1; was = 0; },
    /** Every frame, before drawing: is this a picture worth keeping? */
    wants(ride, now) {
      const at = time(ride), seconds = at - was; was = at; // the time of the ride, not of the screen
      if (ride.inPicture !== (shot?.kind ?? null)) { close(); if (ride.inPicture) shot = { kind: ride.inPicture, brought: 0, best: 0, canvas: null }; }
      if (!shot) return false;
      shot.brought += ride.shows * seconds;
      return ride.shows > 1.12 * shot.best && now - last > 0.12;
    },
    /** Right after drawing, in the same frame: the canvas is empty later. */
    take(ride, from, x, y, w, h, now) {
      shot.canvas ??= Object.assign(document.createElement("canvas"), { width: wide, height: high });
      shot.canvas.getContext("2d").drawImage(from, x, y, w, h, 0, 0, wide, high); shot.best = ride.shows; last = now;
    },
    best() { close(); return [...kept.values()].sort((a, b) => b.brought - a.brought).slice(0, most); },
  };
}

