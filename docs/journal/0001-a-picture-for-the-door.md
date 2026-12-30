# 0001 - A picture for the door

- **Date:** 2026-12-30
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2
- **Decisions:** none new; D-018 and D-031 hold
- **Done when:** `docs/pictures/card.jpg` is 1280 x 720, a JPEG under 150 KB, and shows sheep, rider, chat, counter and the
  call, but no key hints
- **Disk:** nothing new in `build/`; the picture has 139 KB
- **Tag:** none

> The team's site leads to the game with a small card. The card needs a picture that says "somebody rides a bicycle and
> streams".

## What + why
The first try for that card had no chat in it, and then nothing said that somebody streams. The owner chose the moment: sheep
cross, the chat talks, the call says "Sheep! Brake, or scream!". The four key hints are not in the picture, because nobody can
press them there.

`make pictures` in the folder of the prototype takes it again at any time, so the card can follow when the look changes.

**The size of the window decides whether the chat is seen.** The card is only 230 to 380 pixels wide on the site. Letters in
the game never get smaller than 14 pixels. A picture of a small window, drawn finer, therefore has larger letters than a
picture of a large window. Three windows were compared at the size of the card: 1280 x 720, 960 x 540 and 864 x 486. The last
one won. Any lower, and the page would take the layout of a phone.

**The moment is chosen, not lucky.** Twelve rides were held still at the same event. In the ride the tests use, and in four of
the twelve, the rider was on the grass. The one that was taken has the rider on the road.

## Concepts explained
- **Device scale factor.** How many dots of the screen the browser uses for one pixel of the page. With 1280 / 864 = 1.48 a
  window of 864 pixels becomes a picture of exactly 1280, and nothing is blown up afterwards.
- **Hiding by script and not by style sheet.** The page forbids style sheets from elsewhere, also those of a test. Setting
  `element.style` from a script is allowed.

## Key files walked
- `prototypes/02-busy-stream/pictures.py` - `card()` lets a bot ride 75 metres, calls up the sheep, waits until they are on
  the road, and looks at what is written on the page before it takes the picture. `MOMENT` holds the seed and the place.
- `prototypes/02-busy-stream/check.py` - `Chromium.page()` can now draw finer.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a visitor sees chat in five dark bars with coloured names, 230 pixels wide. **Would break if:** they take it
  for a menu. **DESIGN bet:** none.
- **Assumed:** the look stays for a while. **Would break if:** people draw the figures (D-018); then `make pictures` again.

## How to verify
`make -C prototypes/02-busy-stream pictures` prints the size and what is written on the picture, and fails if a part is
missing.
