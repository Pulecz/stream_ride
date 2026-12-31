# Stream Ride

You ride an overloaded bicycle once round a small planet, and you are live the whole time. One hand pedals and steers, the
other aims the phone. Only what the phone shows brings viewers. When nobody watches any more, the ride is over.

![The rider on the dangerous road, a yeti waving behind the rocks; the phone in the corner films it](docs/pictures/crossing.jpg)

It was vibecoded: pulec had it written by Claude Opus 5.6. No human wrote the code line by line, so treat it as something that
may hold mistakes. It is an early version. **Shapes, sounds and chat are placeholders** until people make them, and nobody has
checked the Korean.

**Not public yet.** You can read this because you were invited. Please do not pass it on before pulec says so.
The login of the team's site opens the code as well; a browser that is logged in at one does not ask again at the other.

## Play

On the team's site: open the wiki "How to make open source games with AI" and press "Play Stream Ride". It runs on a computer
and on a phone, in English and Korean, and takes about three minutes.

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

After a fall the two pedals wind the duct tape. `M` turns the sound off. Nothing you do is sent anywhere, except what you write
into "Feedback" at the end and send off; that button is only there where the site has somebody who reads it. `make play` writes
a log of each ride into `prototypes/*/logs/`, on your computer only.

## Tell us

Write an issue on GitHub, in English or Korean: **what made you laugh, what bored you, what broke.** One line is enough. You
need an invitation to the repository there; ask pulec with your GitHub name. How to change something yourself:
`CONTRIBUTING.md`.

## What is in here

| where | what |
|---|---|
| `prototypes/02-busy-stream/` | the game as it is today, plain JavaScript and three.js, no build step |
| `prototypes/01-one-hill/` | the first try, kept for comparison |
| `DESIGN.md` | what the game is, why, and every decision with its reason |
| `CHANGELOG.md` | what is new, for people who play |
| `TASKS.md` | what comes next |
| `docs/journal/` | how it came about, in plain English |

`rules.js` holds the whole game without any drawing. That is why the computer can play 300 rides in seconds, and `make test`
proves that somebody who films nothing never gets round.

## Licence

The code is under the GPL 3 or later (`LICENSE`). Pictures, texts and everything else made for the game are under CC BY-SA 4.0
(`LICENSE-CONTENT`). three.js is under the MIT licence, which lies beside it.
