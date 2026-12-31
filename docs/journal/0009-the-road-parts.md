# 0009 - The road parts

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-019
- **Decisions:** D-042 (one crossing, a safe and a dangerous way)
- **Done when:** G3 and G6 have their numbers in the README of P2: they have, and G2 too
- **Tag:** none

> Behind the tunnel stands a sign. Right it is safe, and nothing happens. Left there are holes, the masts are gone, and only a
> satellite dish on the bicycle keeps the stream alive, as long as one rides upright and has power. Somebody lives there.

## What + why
Until now there was one road, and the only question was how to ride it. Now there is a choice that the viewers have an opinion
about. No menu asks: whoever rides on the left when the rocks between the roads begin has chosen left.

- **Safe:** full signal, one goat, no holes. All 290 rides of the bots that came this way arrived.
- **Dangerous:** seven holes and no masts. The dish finds its satellite in about a second while the bicycle is upright and
  loses it in half a second when it leans. It eats a seventh of a battery bank each second. A yeti stands up behind the rocks,
  walks along for nine seconds and waves. It has a frame in the album, and there is no other way to fill it. Of 300 rides
  about 236 arrive, and those have the higher middle score, 1595 against 1402.

The dish looks like a dish and carries no maker's name. A lamp on its stick is green when it has its satellite, and red while
it searches. The dark phone says which of the two is missing: "Ride upright!" or "All battery banks are empty".

Three things were found on the way:
- **The two roads flickered where they lie on each other.** The ground is round to the sides as well, and a road made of one
  flat strip sinks into the other. A road has eight strips side by side now.
- **The arm of the sign hung over the safe road**, and the camera rode through it. No check found that; a picture did.
- **A number of the steering moved from 0.57 to 0.80 metres** although nothing in the steering had changed. The crossing draws
  numbers from the seed, so the twenty winds of that test were twenty other winds. With 1500 winds the old and the new rules
  give the same, 0.30 and 0.32. The test takes 200 winds now.

## Concepts explained
- **A road is a function.** `bend(s)` says how far aside the middle of the road lies after `s` metres. The second road is the
  same function plus a bulge that begins and ends at zero, so both meet without a corner. Everything that asked for the middle
  of the road now asks `middle(ride, s)`, which knows on which of the two this ride is.
- **Price and prize.** A choice is real when neither side is always right. The bots rode both ways with five different prices
  for the dish. At a tenth of a bank each second nearly everybody arrived on the left, at a fifth not even half of them did.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `FORK`, `DISH`, `second()`, `middle()`, `edges()`, `parts()`, `reach()`, `dish()`,
  `yeti`.
- `prototypes/02-busy-stream/world.js`, `figures.js` - the second road, the rocks, the sign, the dish, the yeti.
- `prototypes/02-busy-stream/bots.js` - the bots `danger` and `lost` steer left.
- `prototypes/02-busy-stream/check.py` - `fork()` rides both ways on three devices.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** people see the sign and read the card in the four seconds they have. **Would break if:** the ride log shows that
  nearly everybody goes right, because that is where they were riding anyway. It writes down the way. **DESIGN bet:** D-042.
- **Assumed:** "ride upright" is something hands can do between seven holes. The bots are upright for four fifths of the time;
  no person has tried it. **DESIGN bet:** D-042.
- **Known:** bots that never film hardly ever reach the crossing, so "filming is needed on both ways" rests on the metres
  before it and not on the dangerous way itself.
- **Known:** two of the places for events are gone, so eight things are planned for a ride and not ten.

## How to verify
`make play`, ride on the left when the card "The road parts!" comes.
