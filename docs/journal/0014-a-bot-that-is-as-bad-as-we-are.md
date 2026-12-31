# 0014 - A bot that is as bad as we are

- **Date:** 2026-12-31
- **Commits:** `this commit`
- **Tier:** 2
- **IDs:** P2, T-025
- **Decisions:** D-046, D-048
- **Done when:** K1, K2 and K5 have their numbers in the README of P2
- **Tag:** none

## What + why
The bots said that 290 of 300 rides arrive. The owner rode three times and never arrived. Both are right: the best bot brings in
9.6 viewers a second, the owner 4.4 to 5.1, and about 6 leave. The game was balanced for a player who does not exist.

So there is a new bot, `hand`. It is the old one with a worse hand: the phone follows 0.85 seconds late and points up to 0.95
radians beside the mark. These two numbers were chosen so that it dies under the old rules where the owner died: at 388 metres
in the middle, with 211 viewers at best. The owner: 424 to 582 metres and 181 to 222. Now the game is balanced for that bot,
and 220 of 300 rides arrive on the safe way, 217 on the dangerous one.

What changed for it:
- Viewers leave a little slower, and no faster in the tunnel. What bores them drives them away more than before.
- What is filmed stays worth looking at for longer.
- The dish needs half the power. Before, the left road was dark for 10 to 19 seconds.
- The phone films the duct tape by itself (D-048). The owner had wound it twice and earned nothing.
- No hole in the first 25 metres behind the tunnel and in the first 15 behind a checkpoint. The owner fell twice at 374 metres.
- The yeti walks beside the rider and not ahead. Before, somebody who never moved the phone had it in the picture.

Each repair for the hand also helped those who never film, up to 33 of 300 got round. That is why a second fall and a second
repair now pay much less than the first, and why tape no longer counts as "you have shown them something" for the rescue.

## Concepts explained
- **A bot as a ruler.** A bot cannot say whether a game is fun, only how often something happens. What it measures depends on
  how it plays. One that aims like a machine measures how hard the game is for a machine.
- **Two bars that pull in opposite directions.** Whoever films badly shall arrive, whoever never films shall not. The two are
  closer than one thinks: things stand at the road, so a phone that points ahead films a good deal by accident. Making
  everything easier opens the door for both, so the change has to be something only one of them gets.

## Key files walked
- `prototypes/02-busy-stream/bots.js` - `hand()` and `HAND`.
- `prototypes/02-busy-stream/rules.js` - `STREAM`, `DISH`, `TAPE.old`; `step()` turns the phone to the tape; `mean()` in
  `drawn()`.
- `prototypes/02-busy-stream/rules.test.js` - K1, K5, and G3 without its upper limit.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** three rides of one person on one road are enough to say how bad a hand is. **Would break if:** the next player is
  much better or worse; then the numbers in `HAND` change first, and the balance after them. **DESIGN bet:** D-046.
- **Missed by one:** K2 asks that nobody arrives who never films. One of 300 who shout, brake and take every dare does.
  Six more mixes did not change that without making it too hard for the hand again. It stays in the README as a miss.
- **Known:** whoever is good now nearly always arrives, 300 of 300 bots. For them the score is what is left.

## How to verify
`make test`, the lines K1, K5, E2 and G3. In the browser `?bot=hand&watch` and `?bot=hand%20left&watch`.
