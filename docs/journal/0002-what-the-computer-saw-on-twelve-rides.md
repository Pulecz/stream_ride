# 0002 - What the computer saw on twelve rides

- **Date:** 2026-12-30
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2
- **Decisions:** none new; D-015, D-018 and D-021 hold
- **Done when:** a page with facts, guesses, sizes and what speaks against each point lies in `build/panel/`, and the owner
  can say which points go on
- **Disk:** `prototypes/02-busy-stream/build/` 67 MB -> 81 MB (`du -sh`), 13 MB of it in `build/panel/`
- **Tag:** none

> The game was judged by ten made-up seats, viewers and streamers. All of them are one language model. Their word is worth
> less than one ride of a person, and nothing was built from it.

## What + why
No ride of a person in the second round is known here yet. Until then somebody can at least look at whole rides, not only at
numbers. Six bots rode on two roads, at the speed of a person, with pictures of every event, every fall and the end, and with
every line of the chat. Then each seat said at most three things, each with what happened, a guess, what would change, how
large that is, and what speaks against it. The page is for the owner alone and is not in git, because guesses are no findings.
What was measured stands here.

**The best moments show the wrong thing.** This is a mistake in the game, and it is T-012. All seven watched rides that met a
rocket end with a picture called "rocket", and on it is a hedge, once with a red tip behind it. The rules ask in which
direction a thing lies and how large it is. They do not ask what stands in front of it. A rocket on the ground behind a hedge
therefore pays, and because it is nearest then, that picture wins. In four more rides, looked at one by one, the goat on the
bags was missing in three of the pictures called "passenger". A puddle behind sheep has the same trouble.

**The road is drawn anew, but its places are not.** `SPOTS` in `rules.js` is a fixed list. Things stand about 40 metres after
each place, holes a little later. Of 300 rides of the bot "both", 64 have their first fall between 140 and 160 metres. Nine of
the twelve watched rides fell at 146 metres.

**The crowd grows and the chat does not.** With 700 people watching a line comes every three to four seconds, as with 100.

**The scooter is filmed nearly always.** The bot "both" met it in 145 of 300 rides and filmed it in 144. Who does not film it
is pushed, and a scream counts as a miss. Whether that is as harmless as D-015 wants it is a question for the owner.

## Concepts explained
- **One seed, one ride.** The same seed and the same bot give the same ride on every device. Two devices with one seed would
  have shown one ride twice, so the computer got seed 7 and the phone seed 21.
- **Real speed.** The rules can run much faster than a person rides. The chat follows the clock on the wall, so a fast ride
  has too few lines. These rides therefore take their three minutes, four browsers side by side.
- **MutationObserver.** The browser tells a script when something is added to the page. That is how every line of the chat is
  written down, although it is gone from the screen after a few seconds.

## Key files walked
- `prototypes/02-busy-stream/pictures.py` - `rides()` starts four browsers with three bots each; `ride()` holds the ride still
  for each picture. `MOMENTS` says when an event is worth one.
- `prototypes/02-busy-stream/game.js` - `?bot=` now takes `calm` and `wild` as well. The copy for a site has no bots.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** bots fall where people fall. **Would break if:** the team falls elsewhere, or not at all; then the fixed places
  are no trouble. **DESIGN bet:** D-021.
- **Assumed:** two roads show what is typical. **Would break if:** the events that were not on them (train, soup, coast) have
  mistakes of their own. **DESIGN bet:** D-027.
- **Assumed:** somebody reads the guesses as guesses. **Would break if:** a point is built because "the panel said so".
  **DESIGN bet:** none.

## How to verify
`make -C prototypes/02-busy-stream bot-rides` rides again and prints one line for each ride; it takes about three minutes. For
the best moments, open `build/panel/pc-both-end.jpg` and look for the rocket.
