# 0015 - Four flags

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-026
- **Decisions:** D-047
- **Done when:** K2 and K4 have their numbers in the README of P2
- **Tag:** none

## What + why
Whoever lost the stream at 500 metres had to ride the same 500 metres again. The owner asked for checkpoints, at least four. Now
two flags stand at the road at 100, 235, 366 and 512 metres. Riding through takes a copy of the whole ride. When the stream
dies, Space, the lower button of a gamepad or the large button starts a new stream from that copy. R or the second button
starts the road again from the beginning.

A new stream gets a little more than the copy holds, or it would die in the same place: at least 100 viewers, one full battery
bank, a phone that works, a crowd that is not bored yet, and one second in which nobody leaves. Somebody may help once more, but
only whoever has filmed something since the flag. Falls and the best number of the ride stay, since they were seen. The list
of best rides keeps one line for the ride and says how many new streams it took.

## Concepts explained
- **A ride is one plain object.** Everything the rules know stands in one object, without a clock and without chance from
  outside. So "save the game" is one call, `structuredClone`, and going on from the copy with the same hands gives the same
  ride. A game that spreads its state over the things on the screen cannot do that so cheaply.
- **A gift is measured on the one who should not get it.** Each thing a new stream adds helps the clumsy rider and the one who
  never films. Both were measured for each gift alone. Four seconds in which nobody leaves let 111 of 300 that never film
  arrive on the dangerous way; the clumsy rider hardly needed them.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `checks()` takes the copy, `goOn()` makes a new stream of it.
- `prototypes/02-busy-stream/game.js` - `begin()` with a ride to go on from, `flagged()`, `onward()`.
- `prototypes/02-busy-stream/scores.js` - `addScore()` with the entry of the stream before.
- `prototypes/02-busy-stream/check.py` - the part `flags`, and the same four flags in Firefox.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** dying still hurts when it costs 130 metres at most. **Would break if:** nobody minds an empty stream any more;
  then the flags go further apart. **DESIGN bet:** D-047.
- **Known:** 4 of 300 roads stay a trap for the clumsy rider at the flag before the tunnel, even after twelve new streams. There
  is little to film for 60 metres. From the start or on another road it goes on.
- **Tried and taken out:** events that wait for the flag, and viewers for whom each goat is new again. Neither helped.
- **Not tested:** a thumb on a real phone. The one for tests was not connected.

## How to verify
`make test`, the lines K2 and K4. In the browser: ride past a flag, let the phone look at the sky until nobody is left, press
Space.
