# 0010 - The same road for everybody

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-020 (first half)
- **Decisions:** D-043 (today's road)
- **Done when:** G7 has its numbers in the README of P2: it has. T-020 stays open until the end screen leads on
- **Tag:** none

> Two people can only compare scores when they rode the same road. Now the first ride of a day is on today's road, the same for
> everybody, and a link leads a friend onto any other.

## What + why
A road comes out of one number, the seed. Until now that number was the clock, and on top of it the road left out what the ride
before had shown. So the same number gave two people two different roads, depending on what each of them had seen before.

Now the number alone decides. Today's road has the number of the day, counted at Greenwich, so that it changes at the same
moment everywhere. The end screen says which road it was, which try, and the best on it before. Then:
- **Same road again** is the large button, because comparing is what it is for.
- **Another road** draws one by chance. That a ride is not like the one before is kept in another way: the game tries numbers
  until one gives a road with at least four new events. It is still one number, so it can still be shared.
- **Today's road** leads back, for whoever is on another one.
- **Copy it for a friend** puts a text into the clipboard: which road, points, metres, falls, tries, and a link. Nothing is sent
  and there is no table of everybody's scores. A page without https may not copy; then the text is shown, ready to be marked.

The text names the day and not "today", since a friend may read it tomorrow. The link leads onto the road of that day.

## Concepts explained
- **A seed.** A computer draws "by chance" from a number, and the same number gives the same draws. Give somebody the number,
  and they have the whole road.
- **Why the test compares text from three programs.** The road uses sine and cosine, and each browser brings its own. If one of
  them rounded differently, a hole could lie elsewhere for a friend. It does not, to six digits behind the metre.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `drawn()` without a memory, `another()`.
- `prototypes/02-busy-stream/scores.js` - `today()`, `dayOf()`, tries and the best for each of the last sixty roads.
- `prototypes/02-busy-stream/game.js` - `roadName()`, `share()`, the buttons.
- `prototypes/02-busy-stream/check.py` - `roads()`; Firefox compares its roads with Node too.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** people want to compare here as they do in a quiz. **Would break if:** nobody presses "Copy it for a friend"; on
  the site nothing is counted, so only asking tells. **DESIGN bet:** D-043.
- **Assumed:** a road that is the same all day does not bore somebody who opens the page five times. The second button is there
  for them. **DESIGN bet:** D-043.
- **Known:** the road is the same, a ride on it is not. Viewers, wind and goats react to what one does.
- **Known:** every change of the rules changes the roads. A link from before an update leads onto another road than it did.

## How to verify
`make play`, end a ride, copy the text, open its link in another browser.
