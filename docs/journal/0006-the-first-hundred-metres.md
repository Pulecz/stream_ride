# 0006 - The first hundred metres

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-016
- **Decisions:** D-045 (teach while riding)
- **Done when:** G1 has its numbers in the README of P2: it has
- **Tag:** none

> Somebody who did not make the game got past the start screen without understanding it, and did not know what to do. Now there
> is nothing to understand before the ride. The road explains itself.

## What + why
The old start screen showed five boxes and waited until each control had been touched once. That sounds careful. But a person
who presses everything to get rid of a screen has touched every control and learnt nothing.

Now one press starts, with whatever is in the hands. Then one card at a time says what to do: pedal, show them the goat, say
thank you, brake, scream back. A card goes when the thing was done, and not before. While there is something to learn, no train
comes and no viewer leaves. For the first 100 metres nobody leaves in any ride, so that the scores of a first ride and of a
hundredth can be compared. The road is the same for both; only the cards are missing for whoever has had them.

Three things showed only when it ran:
- **The goat was in the picture anyway.** The goat stood ahead, the phone looked ahead, and "aim" was learnt by doing nothing.
  Now the goat trots over and walks beside the rider, just outside the picture, and an arrow points to it.
- **Whoever screamed too early had no goat.** It ran away, and the card waited for ever. The goat of the lesson is deaf now.
- **A tap decided too much.** The first press chose the device for the whole ride. Somebody with a touch screen who tapped and
  then took the keyboard would have pressed keys for nothing. Other hands may take over now until the first push of a pedal.

## Concepts explained
- **A gate and a lesson.** A gate asks "did it happen?", a lesson asks "do you know why?". Doing the thing at the moment it is
  needed, and seeing what it does, comes closer to the second than any screen before the start.
- **A monkey as a tester.** One bot presses anything at any time. It finds the ways through that nobody means to take: it was
  the one that screamed the goat away.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `teach()`, `learnt()`, `guide()`.
- `prototypes/02-busy-stream/hands.js` - `woke()`, and `lock()` that holds from the first push on.
- `prototypes/02-busy-stream/check.py` - `lessons()` does all five by keys and by thumbs.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** people read two lines while they ride. **Would break if:** the next one gets stuck again. Then the cards have to
  become pictures. G9 asks exactly that, and the ride log says after how many seconds each lesson was done. **DESIGN bet:**
  D-045.
- **Assumed:** a hundred easy metres do not bore whoever rides for the tenth time. **DESIGN bet:** D-045.

## How to verify
`make play` in a private window: it teaches. Again in the same window: it does not.
