# P1 - one hill

**Throwaway.** Not the game. Exists to answer one question the docs cannot.

Tests: R1, R3, R4. Settles: Q-1, Q-2. Track: feel. Engine: the browser, three.js 0.188.0.
Ladder row: DESIGN.md `## Prototype ladder`.

## Question

> Is it funny to pedal and film at once, or only stressful?

## Build

- One ride of about two minutes, once round a planet of 80 m, with bends, one hill, potholes and a puddle. The way it rides and
  what pays: DESIGN 7.1 to 7.4.
- Five kinds of things to film: a goat, the sunset, the puddle, a fan who wants a selfie, a bowl of soup.
- Viewers are the only life. No signal behind the hill. The battery drains, and speed charges it. The third crack ends it.
- Hands: A and D with the mouse; a gamepad; two thumbs on a phone held sideways. The first screen goes on only when both
  pedals and the aim have worked once.
- A neutral figure of boxes. Chat lines and tones are placeholders.
- A log per ride: device, screen, seed, pushes, refused pushes, falls and their causes, viewers, time, frame times.
- Not in it: food, toilet, gear to choose, days, more than one fan at a time, a real chat, a menu.

## Kill criteria (written before building, not renegotiated)

One round of repairs after the owner's first play. Then the verdict stands (D-019).

| Check | Target | Measured | Verdict |
|---|---|---|---|
| A1 the same ride (headless) | the same seed and the same hands give the same ride at 30, 60 and 144 frames a second | 3 seeds, the whole state equal | PASS |
| A2 who never films loses (headless) | a bot that only pedals loses its stream before the end, on 20 of 20 seeds | 0 of 20 arrived, the longest came 411 of 503 m | PASS |
| A3 it can be won (headless) | a bot with a reaction time of 250 ms that films and steers gets round on 18 of 20 seeds | 18 of 20, 112 s, 237 to 341 viewers at the end | PASS |
| A4 filming costs (headless) | the same bot, watching only the phone, falls at least twice as often | 2.85 falls a ride against 1.25 | PASS |
| A5 it can be ridden (headless) | a rhythm that is off by 15 percent stays upright for a minute on flat road | 20 of 20 seeds, worst lean 0.35 of 0.75, 6.1 m/s | PASS |
| A6 phone (headless) | every control works with two thumbs at 667 x 375 and 844 x 390; the page never scrolls or zooms | both sizes in Chromium 159, 844 x 390 in Firefox 162; no real phone yet | PASS |
| A7 smooth (owner's ride logs) | under 1 percent of the frames take longer than 20 ms, at the size of the owner's screen | 0.10 percent of 24021 frames at 3440 x 1440, worst 40 ms; no phone ride in the log | PASS on the PC |
| B1 laugh (owner) | the owner laughed at least once in the first five minutes | the owner laughed and wants to ride again | PASS |
| B2 again (owner) | the owner started a third ride without being asked; the logs count the rides | the log holds one finished ride; the wish to ride again is the owner's word | PASS on that word |

## Run

```bash
make proto-run P=01-one-hill      # play it on this PC   (inside the dir: make run)
make proto-check P=01-one-hill    # headless PASS/FAIL   (inside the dir: make headless-check)
make proto-test P=01-one-hill     # the rules, the bots and the server (inside the dir: make test)
make play                         # the short name of proto-run
make play-phone                   # home network: prints the address and a QR code
make rides                        # A7 and B2 from the logs of real rides
```

Controls: A and D pedal and steer, the mouse aims, Space starts again. Gamepad: shoulder buttons and right stick. Phone: left
thumb on the two pedals, right thumb drags. M turns the sound off.

## What to judge

- Do you laugh, and at what?
- What do you look at, the road or the phone, and is that your choice?
- When the ride is over: do you start another one?

## Status

Headless check: PASS 2026-12-28, about 50 s, Chromium 159 and Firefox 162. Ratchet (one line per assertion added after a human-found
regression): none yet.

On 300 other seeds it is the same: nobody who only pedals arrives, 90 percent of those who film and steer do, which is exactly
the bar and no more, and whoever only watches the phone falls 2.73 times a ride against 1.14. Both browsers draw on the processor here, so A7 and the
look on a real graphics card are open. The bots cannot say anything about B1 and B2.

## Fix history

**Play-test 1, 2026-12-28, the owner on the PC, keys and mouse.** It is fun and shall get better. The log: round the planet in 141 s, 174 viewers at best, two falls, at 10 s (balance) and 25 s (a fan). 191 of 526 pushes were ignored,
most of them the same pedal again within 0.3 s, and nobody noticed that as a fault of the game but the log. Nothing was
changed here: the answers go into P2, which starts as a copy, and this one stays for comparison.

## Results

Pedalling and filming at once is funny to the owner on the PC. Not known: the phone, and anybody else. Every third push without an
effect is the largest fault found.

## Verdict

Verdict: PASS - pedalling and filming at once made the owner laugh and want another ride. Feeds: Q-1, D-020, journal 0000

## Fallback plan (pre-written)

If riding is fun and filming is not: the phone aims by itself at what is near, and the player only decides when to look. If
filming is fun and riding is not: the road steers (the other answer of D-009's dialog). If neither: the idea is dropped.
