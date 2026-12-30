# 0005 - The bicycle goes where you push

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, Q-1
- **Decisions:** D-035 (steering), D-036 (phones)
- **Done when:** left, right, left, right goes straight in any rhythm (G10): yes. A real phone draws rain with under 1
  percent of the frames over 20 ms (G11): yes while it is cool, not quite when it is hot
- **Tag:** none

> The first people rode who did not make the game, and the owner rode on a phone. Two questions came back: is the rain too
> much
> for a phone, and why does the bicycle keep going left or right? Both had another answer than expected.

## What + why
**The steering drifted.** How far a push leans the bicycle went by the square of the time since the last push. That was the
repair after the very first ride, so that a quick push does little instead of nothing. Nobody asked what it does to a rhythm
that is uneven: left-right, pause, left-right. There the push after the pause is always the strong one, and it is always the
same foot. Perfect alternation went 4.5 metres aside in five seconds and fell in 14 of 20 tries. Now a push that changes
sides leans by half a turn of the crank, the time since the same foot was last down. Both feet have the same one, so they
lean alike. `POSTMORTEM.md` tells how it got past every test.

**The picture lied in curves.** The bicycle was drawn along the road while the rules let it slide straight on. It is drawn
where it really goes now, and it takes a third of a bend by itself.

**The rain was innocent, the phone was hot.** Cool, a Pixel 8a draws everything at 120 pictures a second, rain too. After some
minutes its skin has 39 degrees and Android slows it down. Then a sixth to a half of the pictures came late, with or without
rain. Three things changed. A phone gets 60 pictures a second. The picture in the picture is drawn every second time, from the
start. And what is given up first is what costs most there: shadows and outlines, not sharpness. Fewer points had gained
nothing at all, 45 percent late instead of 47. Hot, it is 0.8 to 2.3 percent now. The bar says 1, so that is a fail, written
down as one. The blur over the wet lens is gone as well: it cost single pictures and looked like a stutter.

**A look at the phone's own picture** found what no number had: it rained inside the tunnel, and the drops pointed in all
directions, because they were turned like confetti.

**The game watched itself too kindly.** It left something out when a third of the pictures were late, while its own bar says
one in a hundred. Now a few late ones in six seconds are enough. What was left out comes back after some calm seconds, unless
the same step was too much twice.

**A changelog** in plain words, `CHANGELOG.md`, tells players what is new. It lies beside the game and not in it.

## Concepts explained
- **Impulse and rhythm.** Each push gives the lean a kick. If kicks to both sides are equally strong, they cancel, whatever
  the time between them. If their strength depends on the time before them, a gallop is a steady force to one side.
- **A phone is a small oven.** It has no fan. What the graphics chip does in its first minute says little; what counts is
  what it can do for ten minutes. So speed is measured after some minutes, and with the temperature beside it.
- **Measuring through the cable.** The browser on the phone lets a program on the PC look at one page over USB. The game
  itself comes through the same cable. `make phone-speed` in the folder of the prototype does both.

## Key files walked
- `prototypes/02-busy-stream/rules.js` - `push()` with `leans`, `roll()` with `RIDE.follows`.
- `prototypes/02-busy-stream/bots.js` - `gallop()`, the rhythm no bot had.
- `prototypes/02-busy-stream/phone.py` - rides the same road again for each scene and times the pictures.
- `prototypes/02-busy-stream/game.js` - `SHORTEST`, `drawAt()`, `lose()` and `win()`; the ride log counts slow frames for each
  event.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a third of a bend is the right help. **Would break if:** curves feel dead, or are still a fight. With more
  help, whoever never looks at the road got round too often. **DESIGN bet:** D-035.
- **Assumed:** one Pixel 8a speaks for phones. It hung on a cable that also charged it, which warms it more than a hand does.
  **Would break if:** an older phone stutters from the first metre. **DESIGN bet:** D-036.
- **Known and left:** whoever never looks at the road gets round in more rides than before, 176 of 300. The next steps of this
  round put more holes on the road; the bar is asked again there. **DESIGN bet:** D-008.

## How to verify
`make test` has G10. With a phone at the cable: `make -C prototypes/02-busy-stream phone-speed`. By hand: ride with a limp,
quickly after one foot and slowly after the other, and the bicycle goes straight.

## Standard feedback
- Helped: rule 28, writing the failure down led to the commit that had caused it, a repair of an earlier complaint.
- Helped: rule 4, a real phone answered in minutes what emulated ones had passed for three rounds.
- Never applied: rule 45, nothing here was hard to undo.
