# 0020 - Nobody hears you in the tunnel

- **Date:** 2027-01-01
- **Commits:** cade00d and 5d42dca (the bar), `this commit`
- **Tier:** 2
- **IDs:** P2, C8, N6 to N10, T-032, T-033
- **Decisions:** D-056, D-057, D-058
- **Done when:** N7 to N10 have their numbers in `prototypes/02-busy-stream/README.md`
- **Tag:** none

## What + why
After four more rides the owner named five things, and two more while they were being repaired.

**A goat that flips.** The picture of the goat asked "have you moved since the last picture?" and turned it by the answer. The
rules take 120 steps a second. A screen with 144 or more pictures a second shows some pictures between two steps, and in those
nothing has moved: turned back, turned again, more than a hundred times a second. At 90 pictures another fault did the same. The
goat that had crossed the road never quite reached its goal. It stepped over it, back, and over it again, for ever. Now an
animal turns by where it went in the last tenth of a second, and only so fast. The goat stops when it has arrived. What was
funny about it stays, once: it turns two or three times, then stands and looks at you.

**Nobody hears you in the tunnel.** The chat answered a scream while the phone said "No signal". Three kinds of things were
wrong there: what somebody waited for ran out in the dark, a scream was answered, and a fall brought comments. And the dark was
shorter than the tunnel: its first and last metres had a signal. Now one question stands before all of it, "does anything get
through?", and where it does not, nothing is heard, nothing is paid and nothing runs out.

**Hard was brutal.** 200 bored viewers were gone after six seconds. Now it takes eight.

**A picture that goes to and fro.** The game leaves things out when pictures come late and took them back when that had not
helped. On a busy computer one sees shaded, plain, shaded. Now Auto only leaves things out during a ride and decides between
two rides what comes back. Who does not want that presses Low or High.

**Is the sound on?** `M` turned it off and nothing on the screen said so. Now there is a button, and during a ride a line says
it is off. The same key also worked while somebody wrote feedback: each m in a letter turned the sound off or on. That is gone.

**"Level" meant two things.** 1, 2 and 3 choose how difficult it is, not a level, and the texts say that now.

## What the measurements changed
- The longer dark and a goat that is across early made every difficulty harder: on normal the bot `hand` fell from 154 to 120
  rides of 300. So in the tunnel only three quarters of those leave who would leave elsewhere, and only every third goat sets
  out early. Normal is at 137 now.
- Whoever always goes left had it too easy on easy: 259 rides of 300, where 250 is the limit. Half an hour went into small
  changes that seemed to help and were chance. Only 600 fresh roads told them apart: the old version has 246 of 300 there, the
  new one 250. The first cure, trucks that bring less, failed another check, since a good rider then gained nothing by riding
  among them. Now the people in the market street step out faster: 245 on the usual roads, 248 on fresh ones.
- One ride in the browser put a picture called "band" into the album with no band on it. Two gaps in the rules were behind that.
  A goat right in front of the phone hid no more than a post would. And from the safe road the phone filmed the band through
  the stalls and bushes between the two roads. Now both hide it. The safe road beside the market brings fewer viewers since
  then, 132 instead of 225 for a good rider.
- The new buttons first stood in the middle of the start screen. Two tests that tap there did not start a ride any more but
  changed the graphics. A person would have done the same. They stand in the corner now.
- A slow computer got the whole picture back before each ride and lost it again within seconds. Now that is tried once, and then
  only after minutes without a late picture.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** a remark answered up to ten seconds late is still understood. **Would break if:** somebody from outside screams
  behind the tunnel and does not know at whom. **DESIGN bet:** D-056.
- **Assumed:** hard is right with eight seconds. The numbers come from a bot; the owner rides twice (N6).
- **Assumed:** Low helps on a busy computer. One ride took 18.9 ms a picture with everything and 9.4 ms with the least. That is
  one ride, and the log writes down which setting was chosen, so the next ones will tell.
- **Not covered:** a viewer who throws a bank in the tunnel. That happens there in about one ride in fifteen, and without it
  some rides would end in the dark.

## How to verify
`make test`, then `make check`. To see it: `make play`, press "Graphics" on the start screen and watch the picture behind it;
press `M` in a ride; scream in the tunnel.
