# 0012 - Pictures of the new round, and one fault that hides

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-006, T-021, T-022, T-023
- **Decisions:** D-038
- **Done when:** the pictures show the fourth round, the owner knows what to try, and both test suites pass
- **Tag:** none

## What + why
The first picture of the README showed a goat from an old round, and the card for links a bicycle without dish and battery
banks. Both are made anew by `make pictures`: the crossing with its yeti, and a ride among sheep. The README also said that
nothing is ever sent. Since the button "Feedback" that is only true as long as nobody sends a text, so it says that now.

The last whole check before the commit failed once: with seed 12 the picture named "duct tape" had no tape on it. The runs
before had passed. 37 more rides on the same road did not show it again: whole checks, twelve speeds of the computer, three to
eight pictures a second, and every single frame of the repair. In 2.4 million steps the rules never named a thing that was not
there.
**So the reason is not known, and the fault is still in the game or in the check.** It has a row, T-022. Until it shows itself
again, the check writes down what it saw: how many things there were, where the camera was, and the small picture itself.

## Concepts explained
- **A fault that comes once in many runs.** Running the check again until it passes hides it. What helps is evidence from the
  run in which it happens, since nobody can call it up on purpose.
- **Evidence has to be tried as well.** The first version of that code kept only the last thing that was not seen, and that was
  a puddle, not the tape. It showed when a probe made the tape invisible on purpose.

## Key files walked
- `prototypes/02-busy-stream/pictures.py` - `card()`, the two pictures for readers.
- `prototypes/02-busy-stream/check.py` - `PIXELS` keeps `unseen`, `moments()` writes it into `build/unseen-<seed>-<time>.json`.
- `prototypes/02-busy-stream/phone.py` - the scene `crossing` for the speed test on a real phone.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** the fault is rare for players too. A wrong picture would stand in their album, and nothing else would break.
  **Would break if:** it comes from something that phones do more often than this PC. **DESIGN bet:** D-033.
- **Not measured:** the speed of the fourth round on a real phone (T-023). The crossing draws a second road and rocks; only the
  PC has said that this is fast enough. The scene for it was tried in Chromium on the PC. **DESIGN bet:** D-042.

## How to verify
`make -C prototypes/02-busy-stream pictures`, then look at `docs/pictures/`. `make test`, `make check`. On a phone at the cable:
`make -C prototypes/02-busy-stream phone-speed ASK="--scenes dry rain crossing"`.
