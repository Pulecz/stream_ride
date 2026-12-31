# 0013 - The belly that stopped the game

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-024
- **Decisions:** D-046
- **Done when:** K3 has its numbers in the README of P2
- **Tag:** none

## What + why
Whoever eats noodles needs a toilet 13 seconds later. The hut for it cannot stand in the tunnel or at the crossing, so between
271 and 512 metres it had to wait. The rules looked only at the next thing that is due, and that was the hut. **While it waited,
nothing else began:** no demand of a viewer, no goat, no yeti. Every second road has a bowl at 252 metres, just before that
stretch, and to stop there is what the game teaches.

The owner's three rides of 2026-12-31 have no event after 269 metres, and they pause where the bowl stands. The logs did not
say who ate, so for these rides it is a very good guess and not a proof. The new test eats at a drawn place in each of 300
rides: before the repair the yeti came in 182 of 276 rides on the dangerous way, and something that was due waited up to 80
metres. Now it comes in 276 of 276, and nothing waits longer than 16.

Four of those rides had another reason: a goat on the bags kept its turn until the yeti's was over. The yeti scares it off now.

## Concepts explained
- **A queue with one door.** Events stand in a line, one at a time, so that nobody has to read two demands at once. Whoever
  stands at the door and cannot go through holds up all others. The hut now steps aside until there is room for it.
- **A log that can be ridden again.** The rules give the same ride for the same presses at the same steps. The log had the
  pedals and the aim with their steps, but voice and brake only as a count, so a ride could not be repeated exactly. It has all
  four now, and where somebody ate.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `hutFits()` says where there is room; `happen()` asks it before the hut gets its turn.
- `prototypes/02-busy-stream/bar.worker.js` - the kind `eats`: a belly that growls from a drawn place on.
- `prototypes/02-busy-stream/game.js` - `voiced`, `braked` and `ate` in the log.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** no other event can hold the door for long. The longest one takes 16 seconds. **Would break if:** a new event
  waits for a place without a limit. K3 would see it only for the hut. **DESIGN bet:** D-046.
- **Known:** a fall counted as one behind 100 metres when it was at 99.6. The number is rounded down now.

## How to verify
`make test`, the line K3. In the browser: eat at a bowl before the tunnel, turn left at the crossing, and look for the yeti.
