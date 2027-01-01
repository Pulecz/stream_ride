# 0022 - Seven repairs from outside

- **Date:** 2027-01-01
- **Commits:** 954e60c (the bar), `this commit`
- **Tier:** 2
- **IDs:** P2, V1 to V7, T-037 to T-043, T-006
- **Decisions:** D-065, D-066
- **Done when:** V1 to V7 have their numbers in `prototypes/02-busy-stream/README.md`
- **Tag:** none

## What + why
Two reports came in by handoff. One says: somebody who had never seen the game could not start. That was a version from before
the lessons while riding (D-045), which were built because of such rides. The other is a list by somebody who looked at the game
without seeing its code. Every point of it was checked against the code, and every one that is about the game was true.

**A correction first.** Entry 0021 says that nobody but the owner has ridden the prototype. That was wrong. Right is: nobody who
did not make the game is known to have ridden it since it teaches while one rides.

What became of each of the seven points:

1. **No 3D graphics, said like a person: done (T-037).** The program took the 3D graphics for granted in its first lines, so
   without them the page was red and full of code. Now the language is chosen first, since an error needs words too. Then the
   graphics are asked for, and a refusal leads to a sentence on what is missing and what helps. The technical text is folded
   away below it, for a report.
2. **A way out: done (T-038).** The start and every error lead to the site, the code and the licence. `place.js` knows which of
   them exist where the copy stands. The copy on GitHub Pages is its own site, so it has no "back".
3. **The pedals show which one is next: done (T-039).** Before the first push L and R take turns, 0.7 seconds each. After a
   push it is always the other one, until the lesson is over. The card at the top still says it in words. Whoever watches the
   road or reads the chat does not read a card.
4. **Zoom: done, except during a ride (T-040, D-065).** See below, it took three tries.
5. **iPhone: done as far as it goes without one (T-041).** `make webkit` runs the game in the engine of Safari. It found two
   faults in the layout. The README has a table of what was tried where and how, and asks who has an iPhone.
6. **Korean: done (T-042, D-066).** `docs/korean.md` shows every sentence in both languages side by side. It is open to whoever
   comes along; nobody is asked by name.
7. **The bar of languages: the marks are set (T-043).** Whether GitHub follows them shows only after a push.

## Ideas for somebody who does not know them
**An enlarged page has two sizes.** When two fingers enlarge a page, the page itself stays as wide as before, and the glass
shows a part of it. Safari gives the size of that part as `innerWidth`, Chrome that of the page. Whoever lays out a picture by
it gets a picture that shrinks under the fingers. `documentElement.clientWidth` is the page in both.

**Who owns a finger.** `touch-action` tells the browser which movements are its own. `none` means: all of them belong to the
page. The ride needs that, since a thumb that drags aims the phone. The start and the end do not. What counts is the narrowest
value among an element and everything around it, so an error page inside a riding page could not be enlarged. That is why an
error is a state of its own and not a box over the ride.

## Three traps on the way to the zoom
- **The test that enlarges nothing.** Chromium has a command for a pinch. Without a window it enlarged no page at all, not
  even an empty one made for comparison. Two made-up fingers, moved apart step by step, do work. Without the empty page one
  would have looked for the fault in the game.
- **The whole glass.** Each finger that was lifted asked for full screen. Chrome does not enlarge a page that has the whole
  glass, and going there threw the zoom away. Now the ride asks for it and nothing else does.
- **The tap that turns the phone.** "Turn the phone sideways" also leads to full screen, because only there a page may turn a
  phone whose rotation is locked. The repair nearly took that away. It is in the tests now.

## What Safari's engine found
Safari keeps its bar on an iPhone, which leaves 331 to 343 points of height. No other size in the tests was that low. The
links of the start screen lay under the pedals. The end of a ride with a checkpoint lost its title and its last links. Both
fit now, and if an end is ever too tall again, one can scroll it.

Letting it scroll showed a third one, in Chromium on a phone of 844 x 390: the tallest end had filled the window to the last
pixel, so the test said that it fits. It has air on both sides now.

## Key files walked
- `trouble.js` - the error page and the links. It knows nothing of the game, so it also works when the game does not.
- `game.js`: `draws()`, `zoom()`, `full()` - asks for 3D, switches the zoom, asks for the whole glass.
- `hands.js` - outside a ride only the tap of one finger that hardly moves counts, and it counts when the finger leaves.
- `cards.js`: `nextPedal()` - which side is next, without a page, so it has a test without a browser.
- `webkit.py` - the engine of Safari in a container without a network.
- `korean.js` - writes the page with both languages; a test compares it with the words of today.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a pedal that lights up is understood without words. **Would break if:** the next person who has never seen the
  game still asks how to go. T-006 asks that.
- **Assumed:** WebKit on Linux lays out a page like Safari. **Would break if:** an iPhone covers a button that is free here.
  Safe areas, the moving bar, speed, sound and two real thumbs are not tested at all.
- **Assumed:** GitHub still counts as its program did when it was read. **Would break if:** the bar has no JavaScript a day
  after the push.
- **Taken into account:** the ride starts when the finger leaves the glass, some hundredths of a second later than before. There
  is no other way to tell a tap from the first of two fingers.

## How to verify
`make test`, `make check`, then `make webkit` if podman and its image are there. By hand: `chromium --disable-3d-apis` with the
address that `make play` prints.

## Standard feedback
- Helped: rule 2, the bar stood before the code, and V5 asked for a height nobody had tested.
- Hurt: nothing this time.
- Never applied: rule 31, no tool was searched for; the image with the engine was known from before.
