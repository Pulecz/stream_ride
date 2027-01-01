# 0021 - A new version begins with one small ride

- **Date:** 2027-01-01
- **Commits:** `this commit`, `1972eb3` (the standard's update)
- **Tier:** 2, records only
- **IDs:** P2, N6, J1 to J6, Q-3, Q-6, T-034 to T-036, M1
- **Decisions:** D-059 to D-064
- **Done when:** every line of the gate in `REWRITE.md` is closed, and the bar of the small ride stands in DESIGN before any
  code
- **Tag:** `p2-prototype-final` at `1bc3d28`, no release

No idiom section: nothing was built.

## What + why
The prototype can do everything it was made to find out about, except one thing: nobody but the owner has ridden it. The owner
decided on 2026-12-31 that the real game begins now and that people try the prototype alongside. This entry writes down what was
decided in those rounds of questions, because until today it stood in a plan that readers do not see.

**Why not go on with the prototype.** It knows one planet, and that planet is written into the rules. Five planets need rules
that read a planet from a file. A friend's ride as a ghost needs rides that end with the same numbers on every device, and the
prototype uses the sine of the browser, which is not the same everywhere. Both are foundations, so both come first.

**Why one small ride.** The first plan built the whole planet and let the owner ride at the end. What is most in doubt is the
look: models from free packs instead of shapes made in code. That shows after one ride, so one ride is built first: flat land, a
goat, a chat, one crossing. If the owner does not like it, it ends there.

**What changed about the drawbridge.** The plan had only a jump over the gap. The notes of the questions say that there
has to be something to film while one waits at a bridge or a ferry. So whoever brakes at the barrier sees a houseboat with a
party go through, and the phone has something to show. Jumping is the other way to do it.

**Hard** is okay for now, maybe too easy. Its numbers stay, and what other people write will show (N6).

## Key files walked
- `REWRITE.md` - the gate, what the prototype measured, and nineteen things it learned the hard way. Each becomes a test.
- `DESIGN.md` 7.14 - the tour of five planets, what the small ride has and what not, and its bar J1 to J6.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** the idea is fun for people who did not make it. **Would break if:** the first three of them stop after one ride.
  Then the bar of P2 has failed, and this work with it. **DESIGN bet:** D-059.
- **Assumed:** models from packs and shapes made in code look like one game once both have the same outline and shading. **Would
  break if:** the goat looks like a visitor from another game. J6 asks that.
- **Assumed:** a sine of our own costs no time that anybody notices. J3 measures it.

## How to verify
`make docs-check readers-check`, and `git show p2-prototype-final --stat | head`.

## Standard feedback
- Helped: rule 40, the plan had the owner ride only at the very end; its line about the smallest slice turned that round.
- Hurt: nothing this time.
- Never applied: rule 31 for the rewrite, since the search for the closest game was done before the first prototype.
