# 0003 - The picture shows what it says

- **Date:** 2026-12-30
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2
- **Decisions:** D-033 (third round), D-034 (the scooter)
- **Done when:** F1 to F4 have their numbers in the README of P2, and the bar was written before the code
- **Tag:** none

> First half of the third round: the best moments show what they are named after, the danger places move, the scooter pushes
> nobody, and a fall can be seen.

## What + why
Twelve whole rides (journal 0002) showed things that numbers had hidden. The owner chose two things to build before the team
rides: these repairs, and an album (next entry).

**The rules paid for things nobody could see.** They knew the direction and the size of a thing, and not what stood in front
of it. Now three things are asked. Is it above the hedge? That is for what stands or flies beside the road. Does something
nearer cover it? And for a sunset, at the moment of the picture: is there a house in front of the sun? The goat on the bags
had another trouble. It was drawn in one place and counted in another, and it sat so close that even a perfect aim showed
hooves. A person who films behind them stretches the arm. The phone does that now, and there is the whole goat with its face.

**The album chose the freshest moment and not the best framed one.** What is filmed wears out, so the first picture always
won, however bad. Now the framing decides, and what is far away is brought nearer, as in a clip.

**The danger was learned by heart.** Everything stood at nine fixed places. Moving them was only half of it: at 145 metres the
road had its sharpest curve as well, because it is made of two waves and both peak at a quarter of the way round. The smaller
wave is lower now. That made the road easier, so five holes lie anywhere.

**The scooter** waves and rides on when nobody films it. Whoever screams sends it away, and that counts as done.

**The dust** of a fall was larger than the rider and lay between them and you. It is small now and rises ahead of the bicycle.

## Concepts explained
- **Tuning on the test.** More than a dozen sets of numbers were tried on the same 300 rides, and the best passed. On 300
  fresh rides it failed: among so many, one is right by luck. Since then each set rode 900 times, 600 of them on seeds that
  were not used for choosing.
- **What is hidden, by difference.** Whether a thing can be seen in a picture is measured by drawing the picture twice, with
  and without the thing. The points that differ are what is seen of it. Hedges, trees and outlines are all taken into account,
  without knowing about any of them.
- **The hedge on a round planet.** A line from the phone to the foot of the rocket passes the hedge at a certain height. The
  planet is so small that the ground bulges up by two metres on the way. That is why the rocket is hidden much longer than one
  would think.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `look()` asks `behindTheHedge()` and `covered()`; `phone()` stretches the arm;
  `drawn()` moves the places; `SEAT` is where the goat sits, for the rules and for the drawing.
- `prototypes/02-busy-stream/album.js` - `crop()` brings near what is far.
- `prototypes/02-busy-stream/check.py` - `moments()` with `PIXELS` measures F1.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** people miss a rocket behind a hedge as the bot does, and wait until it flies. **Would break if:** they turn
  away because nothing happens at first. **DESIGN bet:** D-033.
- **Assumed:** F3 holds with 30 of 30 allowed. **Would break if:** anything on the road changes; the test says so. **DESIGN
  bet:** D-033.
- **Known and left:** whoever never looks at the road gets round on 99 of 300 seeds, before it was 57, since the curve is
  softer. They still fall more than twice as often. **DESIGN bet:** D-008.

## How to verify
`make test` prints F2 to F4. `make check` prints F1; the end screens are `build/moments-3.png` and so on. The owner sees the
rest while riding: `make play`.
