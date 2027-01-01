# Stream Ride

You ride an overloaded bicycle once round a small planet, and you are live the whole time. One hand pedals and steers, the
other aims the phone. Only what the phone shows brings viewers. When nobody watches any more, the stream is over.

It was vibecoded: pulec had it written by Claude Opus 5.6, following
[llm_slop_rules](https://github.com/Pulecz/llm_slop_rules), a set of rules for such projects. No human wrote it line by line.
Treat it as potentially dangerous: it may contain hallucinated code.

![The rider on the dangerous road, a yeti waving behind the rocks; the phone in the corner films it](docs/pictures/crossing.jpg)

It is an early version. **Shapes, sounds and chat are placeholders** until people make them. Nobody has checked the Korean: if
you speak it, [this page](docs/korean.md) shows every sentence beside the English. The streamer is made up, and so is everybody
in the chat.

Tested with Chromium and Firefox on Linux and with Chrome on one Android phone; **nobody has tried it on an iPhone yet**, see
[below](#what-was-tried-and-how). Licence: GPL-3.0-or-later for the code, CC BY-SA
4.0 for pictures and texts. The design and every decision: `DESIGN.md`.

## Play

**[Play it in the browser](https://pulecz.github.io/stream_ride/)**, on a computer or a phone, in English or Korean. Once round
takes about three minutes.

On your own computer you need Python 3 and a browser, nothing else:

```bash
make play          # prints an address, open it
make play-phone    # for a phone in the same home network, prints a QR code
```

| | keyboard and mouse | gamepad | phone |
|---|---|---|---|
| left and right pedal | `A` and `D` | shoulder buttons | `L` and `R`, left thumb |
| aim the phone | mouse | right stick | drag with the right thumb |
| brake, hold it | `S` | left stick back | "Brake" |
| scream, say thank you | space or click | lower button | the big button |
| easy, normal, hard, before or after a ride | `1`, `2`, `3` | cross, left and right | the three buttons |
| after the end: go on from the last flag, not on hard | space | lower button | the large yellow button |

After a fall the two pedals wind the duct tape. `M` turns the sound off and on, and the screen says which. After the end
`R` starts the same road from the beginning and `N` another one. If the picture stutters, press the button "Graphics" until it
says Low.

The game sends nothing by itself. "Feedback" at the end sends what you write and send off to the site you play on, if that
site has a program for it; on GitHub the button opens the form for an issue. `make play` writes a log of each ride, and your
feedback, into `prototypes/*/logs/`, on your computer only.

## Why not Content Warning, or one of the bicycle games

Because nobody was found who joins pedalling and filming. The searches, six on 2026-12-28 and three more on 2026-12-31, stand in
`DESIGN.md` section 1 and `RESEARCH.md`. None of these games was played for this table.

| game | what it is about | what is different here |
|---|---|---|
| [Content Warning](https://store.steampowered.com/app/2881650) | up to four friends film scary things and watch the film afterwards; it has the friends, this one is played alone | you steer while you film, and the viewers answer at once ([RESEARCH.md](RESEARCH.md), R1 to R3) |
| [QWOPCycle](https://side-fx.itch.io/qwopcycle) and [Bikelancing](https://darkfail.itch.io/bikelancing) | keeping a bicycle upright with a few keys, and nothing else; whoever wants the balance itself to be the game finds it there | the road is the smaller problem, the phone the larger one ([RESEARCH.md](RESEARCH.md), R4) |
| [Pedal Pedal Pedal](https://store.steampowered.com/app/5339140) | two riders on one bicycle who have to agree, and a race; it is played together | one rider with two jobs ([RESEARCH.md](RESEARCH.md), R4) |
| [IRL Streaming Simulator](https://lazymanzoid.itch.io/irl-streamer-simulator) | a prototype: a street, a stream, and viewers for shoving and shooting people | nobody is hurt but the rider ([RESEARCH.md](RESEARCH.md), R5) |

## What was tried, and how

| where | how |
|---|---|
| Chromium and Firefox, Linux | whole rides by themselves before each change, with keys, a made-up gamepad and made-up thumbs, in five sizes |
| Chrome on a Pixel 8a | by hand, and by itself for speed and heat; the last three rounds not yet |
| Safari on an iPhone | **never.** Only its engine, WebKit 26.6, on Linux, in the size of two iPhones: start, pedals, aim, end. That says nothing about speed, touch or sound |
| Safari on a Mac, Windows, other phones | never |

Do you have an iPhone? Ride once and [write what happened](https://github.com/Pulecz/stream_ride/issues/new?template=fun.md):
whether it starts, whether both thumbs work at the same time, whether there is sound. "It works" helps, too.

## Tell us

[Write an issue](https://github.com/Pulecz/stream_ride/issues), in English or Korean: **what made you laugh, what bored you,
what broke.** One line is enough. How to change something yourself: `CONTRIBUTING.md`. A way to harm somebody through the game
goes the private way in `SECURITY.md`.

## What is in here

| where | what |
|---|---|
| `prototypes/02-busy-stream/` | the game as it is today, plain JavaScript and three.js, no build step |
| `prototypes/01-one-hill/` | the first try, kept for comparison |
| `DESIGN.md` | what the game is, why, and every decision with its reason |
| `CHANGELOG.md` | what is new, for people who play |
| `POSTMORTEM.md` | what went wrong, and what it taught |
| `TASKS.md` | what comes next |
| `docs/journal/` | how it came about, in plain English |
| `docs/korean.md` | every sentence in English and Korean, for somebody who speaks Korean |

`rules.js` holds the whole game without any drawing. That is why the computer can play 300 rides in seconds, and `make test`
checks that somebody who films nothing does not get round.

The very first version, made before 2026-12-28, is not in here; what was worth keeping is told in the first journal entry.

## Licence

The code is under the GPL 3 or later (`LICENSE`). Pictures, texts and everything else made for the game are under CC BY-SA 4.0
(`LICENSE-CONTENT`). three.js is under the MIT licence, which lies beside it.

## Related projects

| project | what it is for |
|---|---|
| [llm_slop_rules](https://github.com/Pulecz/llm_slop_rules) | rules and checks for building software with a coding agent |
| [llm_lessons_learned](https://github.com/Pulecz/llm_lessons_learned) | what coding agents got wrong, in eight kinds of code |
| [fuguhiki](https://github.com/Pulecz/fuguhiki) | a security second look at code that agents wrote |
| [bench_kit](https://github.com/Pulecz/bench_kit) | benchmarks of Linux desktop programs, from the outside |
