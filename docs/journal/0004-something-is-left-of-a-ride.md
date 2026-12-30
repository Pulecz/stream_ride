# 0004 - Something is left of a ride

- **Date:** 2026-12-30
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2
- **Decisions:** D-033 (third round)
- **Done when:** F5 and F6 have their numbers in the README of P2
- **Tag:** none

> Second half of the third round: the best picture of each kind stays on the device, and an empty frame says that something is
> still missing.

## What + why
A ride left a number and four pictures, and the pictures were gone with the next ride. Now there is an album below them:
thirteen small frames, one for each thing that can be filmed and one for a fall. A frame that has never been filled shows a
question mark. It does not say what belongs there, since the first UFO should be a surprise.

**Every kind has its own frame, always in the same place.** So one sees at a glance which are empty. A new one gets a green
edge and a star, not only a colour.

**The best picture is the one that brought the most viewers,** as in the four large ones above. Two different meanings of
"best" on one screen would confuse people.

**The scores are written first.** They need little room. If the browser has none left for the pictures, the scores are safe,
the old album stays as it was, and the page says so.

**On a phone the list of scores is shorter,** three rides and not five. The frames needed the room.

**The picture for the card stays.** A goat on the bags was tried, 16 pictures. On a card it is a white spot among white sheep,
and it hides the yellow helmet, which is what says that somebody rides there.

## Concepts explained
- **The browser's own store.** A page can keep some text on the device, about five million characters for each site. Pictures
  are not text, so each is turned into a JPEG and then written with letters. A full album needs about 150 000 of them.
- **Text from outside.** Anybody can write into that store by hand, and so can another page of the same site. So what is read
  from it is checked: only a JPEG written as letters gets into the page, never an address, which would make the page ask
  another server.
- **A test that starts full.** An empty album is the easy case. The five devices ride with a store that already has thirteen
  pictures and ten scores, so the end screen is as full as it can get.

## Key files walked
- `prototypes/02-busy-stream/scores.js` - `readAlbum()` believes nothing; `addPictures()` says which are new and whether it
  could be saved.
- `prototypes/02-busy-stream/game.js` - `finish()` turns the pictures into text, once, at the end; `told()` draws the frames.
- `prototypes/02-busy-stream/check.py` - `FULL` fills a device; `first_end()` is a first ride; `both_languages()` looks at
  both.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** empty frames make people curious. **Would break if:** they feel like homework; then the album says nothing
  about whether the game is funny, and D2 has to be read with care. **DESIGN bet:** D-033.
- **Assumed:** thirteen is a number that one fills in some rides; four rides of the bot filled all of them. **Would break
  if:** people film much less than the bot. **DESIGN bet:** D-033.
- **Known and left:** a browser that hides what a page has drawn, as some do for privacy, gives noise for pictures. The frames
  are then filled with noise. **DESIGN bet:** none.
- **Known and left:** whoever arrives at the very edge of the road has a post of the finish gate in front of the camera.
  **DESIGN bet:** none.

## How to verify
`make test` runs the store against broken, full and forbidden ones. `make check` prints how many pictures are there after a
reload, and leaves `build/chromium-phone-small-end-ko.png` and its like. By hand: `make play`, one ride, reload the page, one
more ride.
