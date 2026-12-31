# 0008 - Duct tape

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-018
- **Decisions:** D-041 (duct tape)
- **Done when:** G5 has its numbers in the README of P2: it has
- **Tag:** none

> After a fall something hangs loose, and the ride does not go on until it is taped. The pedals wind the tape. The other hand
> films it. Whoever is in a hurry shouts "good enough", and finds out some metres later that it was not.

## What + why
A fall used to be over when the rider stood again. What people remember of a breakdown is the repair, so the repair is a scene
of its own now. The bicycle stands. Left, right, left, right winds a roll of tape round the bags, eight times for a whole
repair, about two seconds for somebody quick. The same side twice winds nothing. The phone, turned all the way back, shows the
tape and brings about 70 viewers, and there is a frame for it in the album.

The scream button says "Good enough" meanwhile. Then the part comes off again after 30 to 72 metres, the later the more tape was
on it. That gives the bicycle a push to one side, and the viewers laugh. So it is no mistake to choose it, only a gamble.

The tape stays on the bicycle for the whole ride. The end screen says how many metres were used.

Two things were found by looking and not by a number:
- **The tape was in the picture and nobody could see it.** The rules said "well in the middle", and the phone showed a
  handlebar with a dark bag behind it. The arm is higher now, the tape goes round the whole stack, and the roll comes out on
  both sides.
- **The phone never showed the bicycle at all**, because the rider holds it. While somebody mends, the bicycle is in the
  picture; otherwise the tape would hang in the air.

- **The album kept the picture before.** The best moment "duct tape" showed a meadow. Phones, and now the old phone too, draw
  their small picture only every second frame, and the album took what was still there. It gets a fresh one now. On real phones
  this has been so since the second round, one sixtieth of a second late, and nobody could see it.

## Concepts explained
- **One control, two meanings.** The pedals drive and wind, the big button screams and says "good enough". That works only if
  the screen says so at that moment: the button changes its word, and the pedal that is next has a bright edge.
- **Layers.** Each thing in the scene can be shown to one camera and hidden from the other. The bicycle changes its layer
  when the repair begins, and back when it is over.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `TAPE`, `wind()`, `mended()`, `comesOff()`, `tapeThing()`.
- `prototypes/02-busy-stream/figures.js`, `world.js` - six strips of tape and the roll.
- `prototypes/02-busy-stream/check.py` - `tape()` mends with real keys and thumbs: a fall, half a repair, a fall, a whole one.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** turning the phone all the way back while the other thumb winds is hard and funny, not hard and annoying. **Would
  break if:** nobody films it. The ride log counts what the tape brought. **DESIGN bet:** D-041.
- **Assumed:** two seconds of standing still after each fall do not slow a ride down too much. A ride is 3 s longer on average
  (141 to 144 s). **DESIGN bet:** D-041.
- **Known:** the middle score rose from 1812 to about 2050. Scores of earlier versions cannot be compared any more; the list on
  the device starts again with today's road.

## How to verify
`make play`, fall behind the first 100 metres, wind with A and D, push the mouse to the edge.
