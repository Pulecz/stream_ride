# 0019 - What three rides showed

- **Date:** 2027-01-01
- **Commits:** f8fec2b (the bar), `this commit`
- **Tier:** 2
- **IDs:** P2, C8, L6, N1 to N6, T-031
- **Decisions:** D-054, D-055
- **Done when:** N1 to N5 have their numbers in `prototypes/02-busy-stream/README.md`
- **Tag:** none

## What + why
The owner rode the sixth round twice on normal and once on hard, called the difficulty good, and then looked for two buttons.

**A button that hides is no button.** "Feedback" was shown only where a program answers. That is so on one site and nowhere
else, not even in the copy the owner plays. Every copy has the button now: a form on GitHub, a file on the PC of whoever makes
the game.

**A button that looks like a word is no button either.** "Copy it for a friend" had no border and did not say what happens. It
is called "Challenge a friend" now. A phone opens its own share menu; a computer copies the text and shows what it copied.

**Half a second teaches nothing.** The lesson about the phone ended when the goat had been in the picture for half a second, so
somebody who swiped the right way by luck had passed. Now it is two seconds on the left and two on the right, with the same bar
that the dares fill later.

**Two faults that only slow learners met.** Whoever needs eight seconds to understand each card was still learning at the
first crossing, and the lesson stood over its sign. And when the sign came while they were to say thank you, the present was
called off with everything else, and the lesson waited for ever for a thank you that could no longer be said. No test had met
either, since all bots learn at once. Now a lesson waits from the sign to the end of a crossing, and the present comes again.

**"Show me how"** brings the lesson back for a friend with the same phone in their hands. Measured at once, it was a cheat:
four seconds of goat and nobody leaving brought up to 16 percent more points. The goat of a lesson is worth an eighth now.

## Concepts explained
- **A test rider has to be as slow as people.** Our bots do the right thing within a third of a second. What breaks when
  somebody reads, thinks and then tries, they can never show. The new test learns with a delay of up to twenty seconds for
  each card.
- **Late is not the same as busy.** The browser says when a frame was late, not who was at work. The log now also holds how
  long the game itself needed for each frame. When a frame is late and the game was idle, the reason is somewhere else on the
  computer.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `teach()` and `aims()`, the lesson that waits and the goat that changes sides.
- `prototypes/02-busy-stream/feedback.js` - `offer()` decides which of the three ways a copy has.
- `prototypes/02-busy-stream/serve.py` - `letter()` and `keep_letter()`, the file on the PC.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** two seconds on each side are enough to understand the aim. **Would break if:** somebody from outside passes the
  lesson and then films nothing; the log of their ride shows it. **DESIGN bet:** D-055.
- **Assumed:** hard is hard. The bot that is made after the owner gets round in 67 of 300 rides, the owner did at the first
  try, with one fall. One ride proves nothing; N6 asks for two more.
- **Open:** 6 to 10 percent of the frames came late in these rides, 1 is the bar (C8). Drawing less gained nothing. A browser
  left behind by another program's tests kept one and a half processors busy at that time; whether it was the reason is not
  proven, and the next log will tell more.
- **Not measured:** a real share menu. The test uses a made-up one.

## How to verify
`make test`, then `make check`. To see it: `make play`, "Show me how" on the start screen; after the ride "Challenge a friend"
and "Feedback", whose text then stands in `prototypes/02-busy-stream/logs/feedback.txt`.