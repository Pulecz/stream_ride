# Stream Ride - Rewrite record

The standard's rule 40: a rewrite starts at an entry gate. Append-only after the gate closes. Not read whole at session start:
grep it, cite it.

## Entry gate
- [x] Prototype tagged: `p2-prototype-final` at `1bc3d28`
- [x] POSTMORTEM entry naming why the rewrite: "2027-01-01 - a prototype that knows only one planet"
- [x] Rewrite-or-refactor questions answered: D-059
- [x] Target language: plain JavaScript modules, no build step, D-060
- [x] Location, a branch or a sibling repo: the folder `game/` in this repository, D-060
- [x] v1 feature list ruled by the owner: DESIGN 7.14
- [x] Pitfalls harvested and carry-over ruled (sections below)

The prototype stays online and can be played until the owner says that the new version is better. A fault that players meet in
it is still repaired there.

## Rewrite or refactor?

| question | answer |
|---|---|
| does the structure block what is wanted | yes: hills, crossings, tunnel, flags and places are constants at the top of `rules.js`, for one planet |
| a second thing in the way | 22 lines of `rules.js` use `Math.sin` and its relatives, whose last digits differ between browsers; a ride sent as a link would end differently on another device |
| is the prototype small | yes: 2,820 lines without tests |
| how many fixes its history holds | 6 commits of 37 are repairs by name, and each of the last three rounds of features began with more |
| does the owner use it daily | on most days since 2026-12-28, as a player |
| is DESIGN complete | for the first planet, 7.14; not for the other four |
| more than six weeks of work | no, five days |
| does one more change cost more each time | yes: the last five repairs needed four whole runs of the tests, since a change of one number moves the balance of all three difficulties |
| does one failure keep coming back | the balance, each time something is added |

## Prototype metrics

Measured on 2027-01-01 at the tag, in `prototypes/02-busy-stream/` if nothing else is said.

| metric | value | command |
|--------|-------|---------|
| source lines (non-test) | 2,820 | `wc -l` over the `.js`, `style.css`, `index.html` and `serve.py` that the page needs |
| test lines | 2,287 | `wc -l` over `*.test.js`, `bar.worker.js`, `check.py`, `test_*.py` |
| 10 largest functions (lines) | `makeWorld` 228, `makeHands` 82, `person` 75, `draw` 43, `stream` 40, `step` 34, `growth` 33, `drawn` 32, `meet` 31, `happen` 24 | a script that looks for the closing bracket |
| hub files: dispatcher, event loop, renderer (lines) | `rules.js` 783, `world.js` 355, `game.js` 307 | `wc -l` |
| share of code commits touching the most-touched file, and that file | 19 of 28, `game.js` | `git log --oneline -- <file>` |
| median file size (lines) | 55 | `wc -l *.js`, sorted |
| doc lines (*.md) | 2,794 | `wc -l` over the root, `docs/journal/` and the README of the prototype |
| tests (count) | 67 | `grep -c '^test('` in both files |
| commits | 37, of them 28 in the prototype | `git log --oneline` |

## Pitfalls

Status: `test <where>`, `not applicable <D-nnn>`, or `open`. Everything is open until the small ride has its tests.

| source (commit or doc) | what the prototype learned | status |
|------------------------|----------------------------|--------|
| POSTMORTEM, a test that never ended | each test has a limit in time, and the run says which one reached it | open |
| `7fba87a`, D-035 | left and right in turn go straight in any rhythm; a lean by the length of the last pause drifts aside | open |
| `7fba87a`, D-036 | a warm phone stays smooth only if the picture in the picture is drawn every second time and less is drawn when it gets late | open |
| `8759c04`, D-049, D-058 | a picture that gets better and worse during a ride is seen; during a ride it only gets plainer | open |
| `ee824b8` | one event that waits for the player must not stop all others | open |
| `0321364`, D-046 | the balance is set by a bot that rides as well as a real person, never by the best bot | open |
| `d6a6992`, POSTMORTEM | tests have a budget in time, memory and processors, and come after everything else on the PC | open |
| `d9e707f`, D-045 | nobody leaves and nothing falls in the first 100 metres | open |
| `044b479`, D-053 | the card of a crossing goes before every other card, and comes four seconds before the road parts | open |
| `3073ed6` | a picture named after a thing shows it: what is hidden, outside the picture or behind a hedge pays nothing | open |
| `1bc3d28` | somebody right in front of the phone hides half the picture, not what a post would hide | open |
| `1bc3d28`, D-056 | where no signal is, nobody hears, nothing pays, and nothing runs out | open |
| `1bc3d28` | an animal turns by where it went in the last tenth of a second, and a step never goes past its goal | open |
| `1bc3d28` | a key that switches something says so on the screen, and does nothing while somebody writes | open |
| `1bc3d28` | a button never stands where a tap starts the ride | open |
| journal 0020 | differences of ten rides in 300 on the same roads are chance; fresh roads tell | open |
| journal 0018 | who takes the dangerous way has to gain more than who rides beside it | open |
| D-045, T-039 | somebody who has never seen the game looks at the road and not at a card; the pedals themselves show which one is next | open |
| T-037, T-038 | what goes wrong is said in a sentence, in the language of the page, with a way out; the stack lies below | open |
| D-065 | two fingers enlarge every screen except the ride, and its beginning takes that back | open |
| T-043 | lines of code stay under 110 characters on average, or GitHub takes the file for a generated one, and nobody can read it | open |
| `1053e02`, CLAUDE.md | the page loads nothing from elsewhere and has no script inside the HTML | open |
| D-016, D-031 | nobody real and no real place in code, data, tests and pictures | test `scripts/readers_check.py` |

## Carry-over ledger

Nothing is carried over as code (D-001). Numbers are: speed, lean, viewers, batteries, what each thing is worth, the three
difficulties, the lens of the phone. three.js 0.188.0 is used from the folder where it lies.

| module | evidence | D-nnn |
|--------|----------|-------|
| none | | D-059 |

## Size reports

None yet; the first one comes with M1.
