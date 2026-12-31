# 0007 - Three phones and three batteries

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-017
- **Decisions:** D-040 (three phones, one store of power, one rescue)
- **Done when:** G4 has its numbers in the README of P2, and G2 holds: both do, G2 so far on the one road there is
- **Tag:** none

> A phone is a life now, and each life looks worse on the stream. The first is good. The second is old and shows a coarse
> picture. The third is a tablet that stands in the way of the road.

## What + why
Before, the fourth fall ended the ride. Nothing changed between the first fall and the last but some more lines on the glass.
Now each phone survives one fall and breaks with the second. The stream is dark for a moment, then the next phone comes on. The
penalty is something to laugh at, and everybody who watches sees how it stands without a bar or a number.

Three battery banks hang at the back of the bicycle, each with a lamp. They feed the phone, and later the dish as well. If all
three are empty the picture goes dark, and riding fast brings it back.

Once in a ride somebody who is nearly lost is thrown a full bank by a viewer, who also brings some friends.

Two things came out differently from what was planned:
- **The rescue carried people round who never film.** Two of 300 rides without any filming arrived. So the rescue comes only
  for whoever has shown the viewers something before. A fall does not count for that, although it pays well.
- **More lives made the game too easy.** 299 of 300 rides of the careful bot arrive, before it was 293. The viewers leave
  faster now (2.75 to 3.2 a second), and that made hardly any difference to this bot. The dangerous road has to do that work.

## Concepts explained
- **A store and a drain.** One number holds the power, in banks. The phone takes a little each second, speed gives a little
  back. One store for several users makes a choice out of each of them.
- **A threshold with two sides.** An empty store wakes the phone only when a tenth of a bank is there. With one threshold for
  both, the picture would flicker on and off many times a second.
- **Nearest neighbour.** The old phone's picture is drawn 132 points wide and blown up without smoothing. That costs less than
  the good picture and looks exactly like what it is meant to be.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `PHONES`, `BATTERY`, `RESCUE`, `phoneOf()`, `rescue()`.
- `prototypes/02-busy-stream/game.js` - `size()` for the tablet, `drawSlate()` for the coarse picture.
- `prototypes/02-busy-stream/check.py` - `phones()` breaks all of them on four devices.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** people laugh about the coarse picture and do not think that the game is broken. The card and the chat both say
  what happened. **Would break if:** somebody reports it as a fault. **DESIGN bet:** D-040.
- **Assumed:** the tablet is a nuisance and not unfair. It covers the right half of the road, where bowls stand. **DESIGN
  bet:** D-040.
- **Known:** power never runs out for a careful bot (1.2 of 3 banks are left at the end). That is on purpose until the dish
  draws from the same store.

## How to verify
`make play`, and fall four times.
