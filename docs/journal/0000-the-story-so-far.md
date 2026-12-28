# 0000 - The story so far, and a home that others can read

- **Date:** 2026-12-28
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** R1 to R5, P1, P2, S1, Q-1 to Q-6
- **Decisions:** D-001 to D-032
- **Done when:** the game runs and tests itself from this repository, and `make readers-check` finds nothing
- **Tag:** none

> The game was made in one day in a repository that only the owner reads. This entry carries over what matters of it, because
the
> older entries stay there (D-030).

## What + why
**The idea** was a comic bicycle trip that is streamed live. Before any code four games were read about. The useful one is
Content Warning: the same thought, that only the picture pays, was loved for an evening and called empty by the fifth (R1). So
the accidents have to come from the riding (R2), and the chat has to answer to the picture.

**The first prototype** had one hill and five things to film, and the question whether pedalling and filming at once is funny or
only stressful. The owner laughed and wanted to ride again, so it passed. The log of that ride said what the owner did not: 191
of 526 pushes on the pedals did nothing, because the rules refused a second push within 0.3 seconds and people hammer.

**The second prototype** asks whether it stays funny when more happens, and for people who did not make it. It got a voice,
tasks from the chat, donations, scores, Korean and a folder for the site; after another ride a brake, a road drawn anew for each
ride, ten more events and a comic look. Its question is still open: nobody but the owner has played it.

**Now** the game moves here, so that a team can read it and say what is wrong with it.

## What was found on the way
- **A voice that pays a fixed number of viewers replaces the camera.** A bot that only shouted got round in 262 of 300 rides.
  Now shouting pays a part of those who watch, and only while the phone has shown something lately: 0 of 300.
- **Below walking pace nothing may fell the rider.** Most second falls came right after the first one, against the same goat,
  which punishes without being funny. The slow bicycle only stops.
- **A bowl of soup nobody could eat.** Whoever stopped on the far side of the road stood in front of it for ever. Every bot
  stopped on the near side, so no test noticed.
- **A rocket behind a house counted as filmed.** The rules did not know that houses exist. Now the place of the start is known
  when the ride begins, and nothing high stands before it.
- **A measurement next to fourteen running browsers is worth nothing.** One picture took 7 ms there and 2.2 ms alone.

## Concepts explained
- **Rules without drawing.** `rules.js` gets the hands of the player and gives back the state of the world, 120 times for each
  second of the ride. It does not know that there is a screen. So a program can play it, thousands of times faster.
- **Seed.** The number from which all chance of a ride is computed. The same seed and the same hands give the same ride.
- **Outline by an inside-out copy.** A second, slightly larger copy of a shape with its triangles turned round shows only its
  far side. What sticks out behind the real shape is the dark line of a comic.
- **Drawing call.** One order from the program to the graphics card. Few orders with many triangles are cheap, many orders with
  few triangles are not.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `drawn()` draws the road, `BEGIN` and `RUN` hold one line for each event.
- `prototypes/02-busy-stream/world.js`, `figures.js`, `look.js` - the planet, everything that lives or moves, and the comic
  look.
- `prototypes/02-busy-stream/check.py` - whole rides in two browsers, every event on five devices, the time of one picture.
- `scripts/readers_check.py` - looks for what readers shall not find, in files and in commits.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a phone draws this. Only one fast graphics card is measured. **Would break if:** a real phone gives up sharpness,
  shadows and outlines and still stutters. **DESIGN bet:** D-028.
- **Assumed:** bots ride like people. The best one gets round in 271 of 300 rides. **Would break if:** people get round much
  less often; then the crowd leaves too fast. **DESIGN bet:** D-021.
- **Assumed:** the Korean is right. A model wrote it and nobody has read it. **DESIGN bet:** D-024.
- **Assumed:** three minutes are not too long, and the hut is a harmless joke. **Would break if:** people stop before the end,
  or somebody minds it; it is one word in one list. **DESIGN bet:** D-027, D-029.
- **Assumed:** readers keep it to themselves until it is public. The licence lets them pass it on. **DESIGN bet:** D-031.

## How to verify
`make test` ends with `ok` three times and a line `readers-check: ok`; `make check` ends with `RESULT: PASS`; `make play` opens
a ride.
