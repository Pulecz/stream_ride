# 0018 - Three levels, three crossings

- **Date:** 2027-01-01
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, K1, K2, K4, E4, F3, G3, L1 to L6, T-028, T-029, T-030
- **Decisions:** D-051, D-052, D-053
- **Done when:** L1 to L5 have their numbers in `prototypes/02-busy-stream/README.md`
- **Disk:** `prototypes/*/build/` stays at about 150 MB after a whole `make check`
- **Tag:** none

## What + why
The fifth round made the game possible, and with its four checkpoints it became too easy. This round is the answer: three
levels, and two more places where a rider has to choose.

**A level changes few numbers, never the road.** What decides whether somebody gets round is how fast a bored crowd leaves. So
normal and hard mostly turn that one screw, and the rest is easy to say in a sentence: on normal a new stream keeps half of the
viewers; on hard there are no flags, five more holes, and a present can come in the middle of a dare. Because the road is the
same on all three, today's road is still one road, and a friend with the link rides what you rode. A level does not bite before
the tutorial is over and grows to its full strength over 220 metres; without that, 125 of 300 rides on hard ended right behind
the tutorial, which teaches nobody anything.

**The sign that nobody could read.** Somebody was told that the road parts, and in the same moment a puddle dare ended, whose
"too late" took the place of the sign. We rode the old game 300 times to see how often that happens: another card stood where
the sign had been in 131 of 232 rides that got so far. All cards now go through one small file that knows an order: what a
fall asks for, then a lesson, then the crossing, then everything else. What still runs when the sign comes is called off and
costs nothing.

**The trucks** needed the most tries. They came too early and hit people who were still choosing. Then they could be filmed
from the safe road as well, so that raising their worth made the safe road better. Now a truck counts about half from there.

**Two faults that only numbers found.** A comment in the middle of a line had switched off the rest of that line, so that
nobody slid on after a fall any more; every number until then had been measured with it. And five of 300 riders on the narrow
path were hit by a truck after all, where the road slants: rider and truck were compared at two different places along the
road.

## Concepts explained
- **A rider made of chance.** The bot `hand` looks late, steers roughly and misses things, about as the owner does. It rides
  300 roads on each level, always the same 300 with the same mistakes. So "154 of 300" is a fact that changes only when the
  game does.
- **Objects of one shape.** A JavaScript engine reads a field fast when all objects it meets have the same fields in the same
  order. The things on our road had grown a dozen shapes. Together with asking first whether a thing is near at all, one step
  of a ride takes 5 millionths of a second instead of 8, and the same rides come out to the last digit.
- **Which processor.** Four rides at once used six processors, since the engine has helpers of its own. Tied to the first four
  processors they shared them with everything else on the PC and got three. The tests are tied to the last four now.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `LEVELS`, `FORKS` and `TRUCK` hold every number of this round; `traffic()` drives the
  trucks, `besides()` gives the second thing on hard.
- `prototypes/02-busy-stream/cards.js` - `asks()` is the order of the cards, `makeCards()` what stands there right now.
- `prototypes/02-busy-stream/check.py` - `TO_FORK` starts a puddle dare right before the first sign and then asks every picture
  what the card says.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** the bot `hand` is as good as an ordinary player. **Would break if:** people get much better within ten rides, as
  they do; then normal is the new easy. **DESIGN bet:** D-046, D-051.
- **Assumed:** three signs in three minutes are read. **Would break if:** people ride past the third one without looking up.
  **DESIGN bet:** D-052.
- **Not measured:** how it feels. L6 asks the owner, and nobody else has ridden this round.
- **Not measured:** the speed of the trucks and the market on a real phone (T-023).

## How to verify
`make test`, then `make check`. To ride: `make play`, then 2 for normal.
