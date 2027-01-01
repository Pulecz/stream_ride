# TASKS - work born from rulings

Fed by DESIGN rulings (open questions, parity verdicts) and spike results. A row leaves this
list only by becoming a journal entry, whose number replaces the status. Nothing here is
a commitment; order is the owner's priority.

One row is one measured result or one feature; a row that would be bigger than L is split
when it is written (rule 30). A roadmap or wish list is no task ledger: its item becomes a row
here when it is ruled, and the roadmap is then only the row's cited source.

Columns: id | status (open / next / waits on T-nnn, H-n, Q-n, O-n, <repo>:T-nnn, upstream <ref> (a reason) / parked /
handed off to <repo> / superseded by <id> / dropped (<reason>) / done NNNN; `make progress` reads these words;
an ask sent by handoff that has no row there yet is `<repo>:handoff YYYY-MM-DD`, until its report back names the row) |
size (session time, an appetite, not an estimate: S under 1 h, M up to half a working day, L up to one working day) |
title | source (D-nnn, defect Dn, RESEARCH section, spike, owner ask, another repo's `<repo>:D-nnn`) | what (one line,
concrete enough to start from, ending with `done when: ...`).

A heading DESIGN puts after everything else ends `(outside the total, D-nnn)`: its rows stay out of the
`make progress` total.

## Prototypes
| id | status | size | title | source | what |
|----|--------|------|-------|--------|------|
| T-001 | done 0000 | M | P1, one hill | D-008 to D-012, D-019; DESIGN 7.1 to 7.4 | done when: checks A1 to A6 print their numbers in `prototypes/01-one-hill/README.md` and `make play` opens a ride |
| T-002 | done 0000 | S | The owner plays P1 | D-019 | done when: B1, B2 and A7 have an answer in the README |
| T-003 | done 0000 | M | One round of repairs, or the verdict | D-019 | done when: the README's Verdict line is filled and the ladder row with it |
| T-005 | done 0000 | L | P2, a busy stream | D-020 to D-024; DESIGN 7.6 | done when: checks C1 to C7 print their numbers in `prototypes/02-busy-stream/README.md` and `make site` makes the folder |
| T-007 | done 0000 | L | P2, second round: brake, drawn events, comic look | D-025 to D-029; DESIGN 7.8 | done when: E1 to E8 print their numbers in the same README |
| T-010 | done 0001 | S | The picture for the card on the team's site | the owner, 2026-12-30, by handoff | sheep, chat and call, no key hints. Done when: `docs/pictures/card.jpg` is 1280 x 720 and under 150 KB, and the site's project has its path |
| T-011 | done 0002 | S | Twelve rides of the bots, looked at by ten made-up seats | the owner, 2026-12-30, by handoff | facts, guesses, sizes, and what speaks against each point. Done when: the page lies in `build/panel/` and H-3 asks the owner which points go into T-009 |
| T-012 | done 0003 | S | The best moments show the thing they name | journal 0002 | the rocket pays while it stands behind the hedge, the goat on the bags is outside the picture that is named after it, a puddle lies behind sheep. Done when: in the end pictures of seeds 3, 7, 12 and 21 (bot `both`) each thing named is seen, a test keeps it so, and the 300 rides still reach the bar |
| T-013 | done 0003 | S | Places that move, a scooter that pushes nobody, a fall that is seen | D-033, D-034; DESIGN 7.10 | done when: F2, F3 and F4 print their numbers in `prototypes/02-busy-stream/README.md` |
| T-014 | done 0004 | S | An album that fills up from ride to ride | D-033; DESIGN 7.10 | the best picture of each kind stays on the device, an empty frame for the rest. Done when: F5 and F6 have their numbers in the same README |
| T-016 | done 0006 | S | The game teaches while one rides | D-045; DESIGN 7.11 | done when: G1 has its numbers in `prototypes/02-busy-stream/README.md` |
| T-017 | done 0007 | S | Three phones, three battery banks, a rescue | D-040; DESIGN 7.11 | done when: G4 has its numbers there, and G2 holds |
| T-018 | done 0008 | S | Duct tape after a fall | D-041; DESIGN 7.11 | done when: G5 has its numbers there |
| T-019 | done 0009 | M | A crossing, a dish, and who lives there | D-042; DESIGN 7.11 | done when: G3 and G6 have their numbers there |
| T-020 | done 0011 | S | Today's road, and an end screen that leads on | D-043; DESIGN 7.11 | same road again or another, a text to copy, links to the code and to how it was made. Done when: G7 and G8 have their numbers there |
| T-015 | done 0011 | S | A button "Feedback" at the end | D-044, by handoff 2026-12-30 | done when: a made-up program in the test gets the text once and without a name, no key of the game reaches the box, and without the program there is no button |
| T-024 | done 0013 | S | A belly that growls stops nothing | D-046; DESIGN 7.12 | done when: K3 has its numbers in `prototypes/02-busy-stream/README.md` |
| T-025 | done 0014 | S | A normal player gets round | D-046, D-048; DESIGN 7.12 | done when: K1, K2 and K5 have their numbers there |
| T-026 | done 0015 | S | Four checkpoints | D-047; DESIGN 7.12 | done when: K4 has its numbers there |
| T-027 | done 0016 | S | Why a good PC drew the lowest quality | C8, the owner's rides of 2026-12-31 | 7 percent of the pictures of the first ride were late, and the quality never came back. Done when: the reason is named with numbers, and a repair or a reason for none stands in a journal entry |
| T-028 | done 0018 | S | Three levels | D-051; DESIGN 7.13 | done when: L1 has its numbers in `prototypes/02-busy-stream/README.md` |
| T-029 | done 0018 | S | The card of a crossing is never covered | D-053; DESIGN 7.13 | done when: a test repeats the ride on which a dare hid it, and L2 has its numbers there |
| T-030 | done 0018 | M | The trucks and the market | D-052; DESIGN 7.13 | done when: L3, L4 and L5 have their numbers there |
| T-031 | done 0019 | S | Repairs after the first rides of the sixth round | D-054, D-055; DESIGN 7.13 | done when: N1 to N5 have their numbers in `prototypes/02-busy-stream/README.md` |
| T-032 | done 0020 | S | A goat that does not tremble, silence without a signal, a milder hard | D-056, D-057; DESIGN 7.13 | done when: N7, N8 and N9 have their numbers in `prototypes/02-busy-stream/README.md` |
| T-033 | done 0020 | S | A setting for the picture: Auto, Low, High | D-058; DESIGN 7.13 | done when: N10 has its numbers there |
| T-037 | done 0022 | S | No 3D graphics, said like a person | a report from outside, 2027-01-01, by handoff; DESIGN 7.13 | done when: V1 has its numbers in `prototypes/02-busy-stream/README.md` |
| T-038 | done 0022 | S | A way out from the start and from every error | the same report; DESIGN 7.13 | done when: V2 has its numbers there |
| T-039 | done 0022 | S | The pedals show which one is next | the same handoff; D-045, DESIGN 7.13 | done when: V3 has its numbers there |
| T-040 | done 0022 | S | Zoom, except during a ride | the same report; D-065 | done when: V4 has its numbers there |
| T-041 | done 0022 | S | The game in the engine of Safari | the same report; DESIGN 7.13 | no iPhone is at hand. Done when: V5 has its numbers there, and the README says what was tested how and asks who has an iPhone |
| T-042 | done 0022 | S | One page with English and Korean side by side | the same report; D-066 | done when: V6 has its numbers there |
| T-043 | done 0022 | S | GitHub counts the JavaScript | the same report | it takes the folder `prototypes` for somebody else's code, and long lines for generated ones. Done when: V7 has its numbers there |
| T-022 | open | S | A picture named "duct tape" without the tape | journal 0012 | seen once with seed 12 in a whole `make check`, not again in 37 rides. Done when: a file `build/unseen-12-*.json` or a probe shows the reason, and a test holds the repair |
| T-023 | waits on H-2 | S | The speed of the fourth to sixth round on a real phone | D-042, D-052, G11 | done when: the scenes dry, rain, crossing, trucks and market have their numbers from the Pixel 8a in `prototypes/02-busy-stream/README.md` |
| T-021 | done 0017 | M | The repository is ready for everybody | D-038, D-050 | done when: README, CONTRIBUTING and SECURITY speak to strangers, the scan and the read-through leave nothing open, and H-4 asks the owner for the switch |
| T-006 | waits on H-2 | S | The owner and the team play P2, sixth round | D-021, D-025, D-046, D-051 | done when: C8, D1, D2, D3, G9, K6 and L6 have an answer in the README |
| T-009 | done 0003 | S | The owner's new ideas for the game | the owner, 2026-12-28 | ask first; each idea goes into DESIGN 7.7 with its cost and what speaks against it. Done when: the owner has chosen what the next round builds, and its bar stands in a README before any code |
| T-008 | open | L | S1, a bicycle with real physics | D-032; DESIGN 7.9 | Godot 4.8 with Jolt, in `spikes/S1-two-wheels/`. Done when: `RESULTS.md` there opens with a verdict and has a number for W1 to W5 and the owner's word for W6 |
| T-004 | done 0017 | S | A patent search, before anything is public | DESIGN section 1 | for scoring a picture taken in a game, and for pedalling with two buttons; done when: a journal entry names where was searched and what was found |

## The new version
| id | status | size | title | source | what |
|----|--------|------|-------|--------|------|
| T-034 | done 0021 | S | The gate of the rewrite | D-059; DESIGN 7.14 | done when: every line of the gate in `REWRITE.md` is closed |
| T-035 | waits on H-5 | S | The models of the first planet in one file | D-061; DESIGN 7.14 | a tool that reads the packs and writes triangles with colours. Done when: `game/ASSETS.md` names source and licence of each model, and the file is under 1 MB |
| T-036 | waits on H-5 | M | One small ride on the flat land | D-059, D-060; DESIGN 7.14 | done when: J1 to J5 have their numbers in `game/README.md`, and H-5 or its follower asks the owner for J6 |
