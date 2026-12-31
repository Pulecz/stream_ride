# 0011 - The end screen leads on

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-015, T-020
- **Decisions:** D-043, D-044 (a button "Feedback")
- **Done when:** G7 and G8 have their numbers in the README of P2: they have. A made-up program gets the text once and without a
  name, no key of the game reaches the box, and without the program there is no button: so it is
- **Tag:** none

> Whoever has finished a ride and wants more had one button. Now there are four links, and a box for a few lines to the team.

## What + why
Nobody but the owner has said anything about the game so far, and there was no place to say it. And the game is meant to be
taken apart and made better by others, but it did not say where.

- **Links:** what changed, how it was made, the wiki on making a game, the code. The link to the code appears only when
  everybody may read it.
- **Feedback (T-015, asked for by handoff):** a box, a text of up to 1,000 letters, "Send". A small program on the site takes
  it; the game asks at the first end screen whether that program is there, and shows no button otherwise.

Before "Send" the box says who reads the text and that an answer can stand on a page for everybody, without the name of whoever
wrote. The handoff had an older sentence, "only the team reads it". The site publishes answers since, so the promise would have
been false.

One mistake cost a run: the words had a new entry `code` for the link, and `code` was already the code of the language.
JavaScript takes the later one and says nothing. The browser said it: "Invalid language tag: The code".

## Concepts explained
- **What differs from copy to copy stands in one file.** On the PC of whoever makes the game rides are written down; on the site
  a program takes a text; elsewhere neither is there. `place.js` holds these addresses and `for_site.py` writes them.
- **A calculation against robots.** Before the program takes a text, the browser has to find a number that fits it. That takes a
  twentieth of a second for one text, and a long time for somebody who sends a million.
- **Keeping a game's hands off a text field.** The game listens to every key: A, D, S, Space, M, and to every finger. The box
  stops them before they get to the game.

## Key files walked
- `prototypes/02-busy-stream/feedback.js` - the calculation, sending, the box.
- `prototypes/02-busy-stream/place.js`, `for_site.py` - what lies beside a copy.
- `prototypes/02-busy-stream/check.py` - `beside()` with a made-up program that refuses in four ways.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** the wiki lies beside the game, in the folder `open-games`. **Would break if:** only the game is uploaded; then
  two links lead nowhere, and no test here can see that. **DESIGN bet:** D-038.
- **Assumed:** a phone keyboard leaves the upper third of the screen free. The box stands there. Not tried with a real keyboard
  on a real phone. **DESIGN bet:** D-044.
- **Known:** the page "How it was made" in the wiki tells about an older round of the game.
- **Known:** the real program was not asked from here, only a made-up one after its description and one value it is sure of.

## How to verify
`make check`, then the pictures `prototypes/02-busy-stream/build/beside-*.png`.
