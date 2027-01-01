# P2 - a busy stream

**Throwaway.** Not the game. Exists to answer one question the docs cannot.

Tests: R1, R3. Settles: Q-2, Q-3. Track: feel. Engine: the browser, three.js 0.188.0.
Ladder row: DESIGN.md `## Prototype ladder`. It starts as a copy of `../01-one-hill/`, which stays as it is.

## Question

> Is it still funny when more happens at once, and for people who did not make it?

## Build

- P1, and on top of it DESIGN 7.6: one voice button, donations, dares, a tunnel, rain, a goat that rides along, an easier start,
  every push with an effect.
- At the end the four best pictures the phone took, a score and the ten best rides of this device.
- Second round: a brake, a road drawn anew for each ride, ten more events, a finish with fireworks, 650 m, a comic look
  (DESIGN 7.8).
- Third round: best moments that show what they name, danger places that move, a scooter that pushes nobody, an album that
  fills up from ride to ride (DESIGN 7.10).
- Fourth round: the first metres teach, three phones and three battery banks, duct tape, a crossing with a dish and a yeti,
  today's road, an end screen that leads on (DESIGN 7.11).
- Sixth round: three levels, a card for the crossing that nothing covers, a road with trucks, a market street, 848 m
  (DESIGN 7.13).
- The page finds out whether it is a phone or a desktop; English and Korean; on the site it sends nothing but a text that
  somebody writes into "Feedback" and sends off.
- Figure, shapes, tones, chat and dares are placeholders. Not in it: gear, days, a real chat, a table for the team.

## Kill criteria (written before building, not renegotiated)

| Check | Target | Measured | Verdict |
|---|---|---|---|
| C1 pushes (headless) | no push without an effect; a bot that hammers like the owner did (a push every 0.2 s, 41 percent on the same side) stays up for a minute on flat road, 20 seeds | every push gives speed and lean, 1 to 60 steps after the last one; 0 falls on 20 seeds, worst lean 0.74 of 0.75; 6.0 m/s hammering, 6.1 in rhythm | PASS, at the edge |
| C2 films nothing (headless) | a bot that never films gets round on 0 of 300 seeds | 0 of 300, and 0 of 300 for a bot that also shouts and thanks; the longest came 480 of 503 m | PASS |
| C3 can be won (headless) | the bot that films, steers, thanks and takes dares gets round on at least 270 of 300 seeds | 280 of 300, 110 s, 1.00 falls a ride; 2.68 falls with eyes on the phone only | PASS |
| C4 start (headless) | no fall by hole, balance or fan in the first 100 m, 300 seeds | none in 1200 rides; 142 falls there, all by a goat or the hedge | PASS |
| C5 variety (headless) | each surprise and each dare turns up in at least 100 of 300 rides; never two of dare, donation and surprise at once | gift 300, film 296, rain 253, coast 210, puddle 206, goat on the bags 133 of 300; never two at once | PASS |
| C6 device (headless) | 667 x 375 and 844 x 390 phones, a 1024 x 768 tablet, a laptop with a touch screen and a PC get the right start screen; nothing is covered, nothing scrolls | right on all five, in both languages, with cards, gifts and surprises called up one by one; pictures looked at | PASS |
| C7 site (headless) | the folder of `make site` plays under the address path and the security rules of the site; it asks no other server and sends nothing | 19 files, 2.3 MB; two rides, no request during them, no blocked file, no bot | PASS |
| C8 smooth (owner's ride logs) | under 1 percent of the frames take longer than 20 ms, on the PC and on a phone | PC, five rides: 1.28, 6.9, 2.1, 2.2 and 2.8 percent. The game needs 1.3 ms for a picture there and 5.7 are left, so something else on the PC was late; not proven what. In the fifth ride it drew less once, for nothing, and gave everything back (D-049). A Pixel 8a: see G11 | FAIL on the PC |
| D1 laugh (owner) | at least one new thing made the owner laugh | - | - |
| D2 team (owner asks them) | at least half of the team members who try it ride three times; their own score table counts the rides | - | - |

The tunnel is on the road of every ride. It counts as a place and not as a surprise that takes a turn.

## Second round (D-025 to D-029; written before its code)

The owner rode the first round once on the PC: arrived in 142 s, no fall, best 258 viewers. Then they asked for more events,
better graphics and a brake. C1, C4 and C7 stay in force. E replaces C2, C3, C5 and C6 for the longer road.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| E1 brake (headless) | from 6 m/s to a stop within 5 m, no fall when upright, 20 seeds; works together with pedals and aim on keys, gamepad and phone | at most 3.5 m, 0 falls on 20 seeds; pedals and aim go on while the brake is held, on all three (check.py) | PASS |
| E2 films nothing (headless) | 0 of 300 get round, also when the bot shouts, eats and brakes | 0 of 300, the longest came 476 of 653 m; 0 of 300 for the bot that shouts, eats and brakes | PASS |
| E3 can be won (headless) | the bot that does everything gets round on at least 270 of 300 seeds | 271 of 300, 155 s, 1.5 falls a ride; 3.7 falls with eyes on the phone only | PASS, at the edge |
| E4 variety (headless) | each event in 75 to 240 of 300 rides, the finish and gifts excepted; no two rides in a row on one device with the same list of events | between 107 (the hut) and 154 (rain) of 300; 285 different lists in 300 rides in a row, never the same twice running | PASS |
| E5 fair (headless) | who brakes is never hit by the train or the sheep; a bot without a brake hits the barrier in at least 9 of 10 crossings; none of the new events in the first 100 m | with a brake: barrier 0 of 143, sheep 0 of 137; without: barrier 142 of 144, sheep 85 of 134; none of them before 100 m | PASS |
| E6 screens (headless) | the five devices of C6, both languages, every new event: nothing covered, nothing scrolls | ten new events on five devices in both languages: nothing covered, nothing scrolls; pictures looked at | PASS |
| E7 speed (the owner's graphics card, then their logs) | under 4 ms a frame at 2560 x 1440 and under 300 drawing calls; the owner's rides under 1 percent slow frames | at most 2.2 ms (usually 1.7), 245 drawing calls, Radeon RX 9070 XT; with three crossings 3.5 ms (usually 2.1), 283 calls (2027-01-01); the owner's rides are missing | PASS for the card |
| E8 site (headless) | as C7, with the new files | 21 files, 2.3 MB; two rides, nothing sent, no blocked file, no bot | PASS |
| D3 laugh and look (owner) | one new event made the owner laugh, and it looks better | | |

## Third round (D-033, D-034; written before its code)

Whole rides of the bots were looked at (journal 0002): the best moments showed other things than they said, the danger places
were the same on every road, and nothing but a list of scores was left of a ride. C1, C4, C7, E1, E2, E4, E5, E7 and E8 stay in
force, and so does the bar of E3.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| F1 best moments (headless) | seeds 3, 7, 12 and 21, bot `both`: in every picture the album keeps, a ray from the phone hits the thing the picture is named after | forty pictures of four rides, all that go into the album: the thing named fills 1.6 to 54 percent of them, and nothing but sky is where the sun is. A fall is not measured. Measured by drawing each picture with and without the thing, since rays took too long and missed flat things | PASS |
| F2 can still be won (headless) | the bot that does everything gets round on at least 270 of 300 seeds (E3) | 275 of 300, 151 s, 1.46 falls a ride; 275 and 274 on 600 seeds that were not used for tuning. With eyes on the phone only 3.43 falls | PASS |
| F3 places (headless) | no stretch of 20 m holds the first fall of more than 30 of 300 rides of that bot; before: 64 | 30; 27 and 28 on the 600 other seeds. With any 20 m and not only every twentieth metre it was 66 before | PASS, at the edge |
| F4 scooter (headless) | whoever ignores it or screams at it is never pushed and never loses viewers for it | the bicycle leans step for step as without it, and there are never fewer viewers | PASS |
| F5 album (headless) | the best picture of each kind is there after a reload; a broken, full or forbidden store never stops the game | ten pictures of a ride are the same after a reload, about 11 000 characters each, so a full album needs about 150 000. Ten broken stores, a full one and two forbidden ones: the ride's own pictures are shown, and what was there stays | PASS |
| F6 end screen (headless) | five devices, both languages: nothing covered, nothing scrolls, with an empty and with a full album | twenty end screens, the full ones with 13 frames and ten rides in the list. A phone shows the best three rides, before it was five | PASS |

The album gives a reason of its own to ride again. So D2, three rides, says less about whether it is funny; its bar stays, and
whoever asks the team asks this as well: did you ride again because it was funny, or to fill a frame?

## Fourth round (from D-035 on)

G10 and G11 are repairs that came before the rest of the bar; G10 was written after the fault was found, with its limit before
the repair was measured.

The first player who did not make the game got past the start screen without reading it and did not know what to do. The owner
found that the bicycle goes aside although left and right take turns. E and F stay in force, on the new road, but for one
number: E3 asks for 270 of 300 on the safe way, and G3 says what the dangerous one has to do. If G9 is a no, or nobody rides
twice, more things to do are not the answer.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| G1 teaching (headless) | no card goes before its action was done, with random keys too; nobody loses a viewer before 100 m, in 300 rides of each bot | 60 rides of a bot that presses anything and 60 of one that rides like a person: five of five learnt, none without doing it; that one is through after 41 m, at the latest after 12 s. No viewer lost before 100 m in 1500 rides. By keys and by thumbs in the browser too | PASS |
| G2 filming is needed (headless) | whoever never films gets round in 0 of 300 rides, shouting or not, on both ways | 0 of 300 for each of three such bots, silent, shouting, and steering for the dangerous way; the longest come 449, 484 and 474 of 653 m, so few of them see the crossing at all | PASS |
| G3 the choice is real (headless) | the bot that does everything gets round in at least 270 of 300 rides on the safe way and in 200 to 255 on the dangerous one, there with the higher middle score of those that arrive | 598 rides, half of them steering left: safe 290 rides, all arrive, middle score 1402; dangerous 308 rides, 236 of 300 arrive, middle score 1595. The yeti shows up in 282 of the 308, never on the safe way | PASS |
| G4 phones and power (headless) | no ride ends broken while a phone is left; dark only without power or signal; at most one rescue a ride, never before 100 m | in 2100 rides each that ended broken had six falls behind 100 m, two for each phone; never dark with power left; never a second rescue. Who does everything ends with phone 1, 2, 3 in 202, 91 and 7 of 300 rides and is rescued in 38, with eyes on the phone only in 250. All three phones, the dark moment, the banks and the rescue are looked at on four devices | PASS |
| G5 tape (headless) | wound to its end it holds until the next fall; after "good enough" the part drops off within 100 m; nobody falls while winding | 2118 whole repairs in 1500 rides, 2.0 s each: none came off, nobody fell or rolled away. Half a one comes off after 30 to 72 m. Filming brings 71 viewers a repair. Mended with real keys and thumbs on three devices | PASS |
| G6 dish (headless) | on the dangerous way: upright and with power there is signal, leaning or without power there is none, and the phone says which of the two | signal 1.1 s after sitting up, none 0.45 s after leaning over, none without power. Nobody gets through the rocks between the two roads. Card, both ways, yeti and both reasons on the phone are looked at on a PC, a small phone and a tablet | PASS |
| G7 same road (headless) | the same seed gives the same things in the same places in Chromium, Firefox and Node, whatever the device had before | six roads, today's among them, are the same text in Chromium, Firefox and Node, to a thousandth of a millimetre. Today's road comes up on a full device; the same again, another one, back to today's and the link of a friend are pressed on a PC and a small phone | PASS |
| G8 screens and site (headless) | five devices, two languages: nothing covered, nothing scrolls; the copy for a site sends nothing but a Feedback text after "Send" | every end screen, both ways, all three phones, and the box of the feedback looked at on up to five devices in both languages. The copy asks once, at the first end, whether somebody takes a text; then nothing, until "Send". The text arrives once, whole, with its road and without the login of the site; it stays in the box after each of three refusals. No key, finger or gamepad of the game gets into the box | PASS |
| G9 people | somebody who has never played gets past 100 m without asking; the owner watches | | |
| G10 steering (headless) | left and right in turn, the pause after one foot up to three times the other: under 1 m aside in 5 s on straight road, no fall, 200 winds | at most 0.4 m, 0 falls of 2000; before 4.5 m and 14 falls of 20. With 20 winds, as first measured, the number jumps between 0.5 and 0.8 m | PASS |
| G11 a warm phone (Pixel 8a at the cable) | after four minutes of riding, dry and in rain: under 1 percent of the frames over 20 ms (C8) | cool: 0 to 0.7 percent. Hot, 39 degrees on the skin, slowed down by Android: 0.8 to 2.3 percent in four scenes of 32 s; before 16 to 54 percent | **FAIL** when hot, PASS when cool |

## Fifth round (from D-046 on)

The owner rode the fourth round three times on 2026-12-31, on one road, and it is too hard: dead at 454, 582 and 424 m, each
time because the viewers had left, once without a single fall. The bots had said that 290 of 300 arrive. They film twice as
well as a person, and something they never do, eating at a certain place, stopped all events for 240 metres (D-046 to D-048,
T-024).

Written before the code. The old rules mean the state of commit `46933f5`. **This changes G3:** the bot that does everything no
longer has to fail on the dangerous way in 45 of 300 rides. There it still has to earn more, and the bot `hand` has to fall
more.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| K1 a normal player (headless) | the bot `hand` dies under the old rules where the owner died: middle between 380 and 582 m, best number 180 to 230. Under the new ones it gets round in 210 to 250 of 300 rides on each way, at the first try | old rules, 150 roads: middle 388 m on both ways, best number 211 and 204. New ones: 220 of 300 on the safe way, 217 on the dangerous one, 1.01 and 1.28 falls a ride | PASS |
| K2 boring still dies (headless) | whoever never films gets round in 0 of 300 rides without a checkpoint, and in under 90 of 300 with up to twelve new streams | without a checkpoint: silent 0 of 300 on each way; with a voice, the brake and every dare 1 of 300. With twelve new streams: silent 52, with a voice 39, on the dangerous way 77. The bot `hand` gets round on 296 of 300 roads then, on 13 of them after more than three | FAIL by one ride, in the first half |
| K3 nothing blocks (headless) | after a bowl eaten anywhere no event waits for the toilet; the yeti comes in every ride on the dangerous way that is still alive 30 m behind the rocks' beginning | 300 rides, each with a bowl at a drawn place between 120 and 540 m: the yeti in 276 of 276 rides on the dangerous way, before 182. What is due waits 16 m at most, before 80 | PASS |
| K4 checkpoints (headless) | from each of the four, by keys, thumbs and gamepad, in Chromium and Firefox: the same road, at least 100 viewers, one bank, a phone that works, and riding again within a second of the press | all four in both browsers, on the same road with 100 viewers, one bank and a working phone; riding 14 to 86 ms after the press in Chromium, 56 to 61 ms in Firefox (no gamepad there). Not tested on a real phone | PASS |
| K5 tape (headless) | a whole repair brings at least 60 viewers with the first phone, wherever the hand points | 68 to 91 viewers for 30 ways to hold the phone; afterwards it points where the hand does. By keys and by thumbs on three devices too | PASS |
| K6 the owner | three rides: gets round at least once, and says whether it is still too hard | one ride on a PC, not three: round at the first try, 158 s, two falls, at best 795 viewers, 1222 points. Then the owner put it onto the site; whether it is too easy now was not said | PASS, on one ride |

## Sixth round (from D-051 on)

The owner enjoys it and finds it too easy now, above all with the checkpoints. On one ride a dare's card came over the card that
announces the crossing, so the way was chosen without knowing it. K6 says that the easy level is right as it is; everything new is
measured against it. Written before the code.

**This changes:** K1 holds for the level "easy" and on the longer road. E4 asks for 75 to 240 rides as before, but an event that
was drawn for a stretch beside a crossing falls out for whoever takes the other way. G3 is asked of each of the three crossings.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| L1 levels (headless) | the bot `hand` gets round without a checkpoint in 210 to 250 of 300 rides on easy, 120 to 165 on normal, 30 to 75 on hard; the bot that does everything well in at least 150 on hard; whoever never films in none, on any level | `hand` gets round in 235 of 300 on easy (245 on the dangerous ways), 154 on normal, 67 on hard; the good bot in 300 on easy and 277 on hard; three bots that never film in 0 of 300 on each level. The road is the same on all three, apart from five more holes on hard | PASS |
| L2 card (headless) | in 300 rides the card of each crossing comes at least four seconds before the road begins to part, stays at least three, and nothing covers it but what a fall asks for; afterwards it comes back | before, another card stood there in 131 of 232 rides that got so far, 4.7 s after the sign on average. Now, over 12085 crossings: at least 4.4 s before, at least 8.9 s long, and instead of it only what a fall brings with it (duct tape, its end, another phone), 4.0 s at most. The ride with the puddle dare is a test, and is ridden in the browser as well | PASS |
| L3 choice (headless) | on each crossing the dangerous way costs more falls and brings more viewers than the other | the good bot, safe against dangerous. Trucks: 0.04 and 0.87 falls, 260 and 298 viewers. Behind the tunnel: 0 and 0.72 falls, 237 and 512 viewers. Market: 0.03 and 0.82 falls, 219 and 379 viewers. `hand`: more falls and more viewers on each of the three too. Without a fall the trucks are 1.0 s faster | PASS |
| L4 trucks (headless) | whoever keeps to the narrow path is never hit by a truck, in 300 rides; whoever rides in the lane is honked into the ditch | 900 trucks went past 300 riders on the path and hit none; 300 of 300 in the lane land in the ditch; nobody is run over | PASS |
| L5 screens (headless) | five devices, both languages, all three crossings, the choice of a level: nothing covered, nothing scrolls | start and end with each level on five devices in both languages; the three crossings, both ways, on three devices. A level is chosen by a press, a finger or a key, starts nothing, and is still there after a reload. A link leads onto the same road and level | PASS |
| L6 the owner | three rides on normal: not round every time, and wants another one | two rides instead of three: round at the first try, then nobody left at 369 m and round with one new stream. One ride on hard: round at the first try with one fall and the best score so far. Says the difficulty is good | PASS on normal, with two rides; hard is open, see N6 |

### Repairs after these rides (D-054, D-055; written before their code)

The owner did not find the feedback button, which hides where no program takes a text, and did not see that "Copy it for a friend" is a
button. The aiming lesson ends after half a second with the goat in the picture, so a lucky swipe passes it. And somebody who needs
eight seconds to understand each card is still learning at the first crossing, where the lesson covers the sign: in 9 to 19 of 25 rides.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| N1 feedback (headless) | on the PC a text lands in a file, once; the page on GitHub leads to the form there; the site is as before | one text, one entry in `logs/feedback.txt`, and it cannot be sent twice; on the page for GitHub one press opens the form and asks no program; the tests of the site pass unchanged | PASS |
| N2 end screen (headless) | five devices, both languages: nothing covered, nothing scrolls. One press copies the text and shows it, or opens the share menu of a phone | nothing covered and nothing scrolls, also with the copied text open; the share menu gets the text and the link, and closing it changes nothing. The menu in the test is a made-up one | PASS, a real share menu is not tried |
| N3 lesson (headless) | nobody passes the aim without two seconds on each side; no lesson covers a sign, also for somebody who needs 12 seconds for each card | the goat is held two seconds on each side; whoever presses anything gets through in 47 of 60 rides, by luck; no lesson over a sign in 60 rides with delays of 1 to 20 seconds. At 20 seconds a card nobody finishes within one ride | PASS |
| N4 once more (headless) | "Show me how" teaches all five to somebody who has learnt them; without it a returning player gets none | all five on a PC and a small phone, and the next ride teaches nothing. Learning once more brings a good rider 1.3 percent more viewers before the first crossing; at the end 3593 points against 3654, a weaker one 1083 against 1035 (300 rides each) | PASS |
| N5 balance (headless) | L1 to L4 hold | round without flags: 235 of 300 on easy, 154 on normal, 67 on hard; the good rider 277 on hard; whoever never films 0. A sign comes 4.4 s before the roads part and stands 8.9 s, at least. 900 trucks hit nobody on the path | PASS |
| N6 the owner | two more rides on hard: not round both times | one ride since, over after 239 m; the owner calls the loss of viewers too brutal, so hard is made milder (N9) and the two rides come after that. After N7 to N10: okay for now, maybe too easy; how the rides ended was not said | open, what other people write will show |

### Five more repairs (D-056 to D-058; written before their code)

After four more rides the owner names a goat that flips left and right, a chat that answers in the tunnel, a pothole in there that
still brings comments and viewers, a loss of viewers on hard that is too brutal, and a picture that jumps between shaded and plain.
Measured on the version they rode, 40 rides, in the worst second: a goat that has crossed the road turns round 61 to 81 times at 90
and 100 pictures a second, since it trembles around its goal; at 144 every goat does, since the drawing asks whether it moved since the
last picture. Of 28 falls in the tunnel all brought comments and 4 brought viewers: its first 2.5 and last 4.5 metres had a signal.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| N7 goat (headless) | at 60, 90, 100, 144, 165 and 240 pictures a second: one shake of at most three turns after it has crossed the road, otherwise no goat and no sheep turns round more than once within a second; a goat still crosses, and still runs round you in the lesson | at all six speeds, and at 165 with every fourth picture late: at most one turn within a second, 0.03 a second on average; 11 of them crossed the road in 48 rides and shook twice; in 24 of 24 lessons the goat ran round the rider. The old drawing in the same test: 49 turns within a second at 144, 92 at 165 | PASS |
| N8 no signal (headless) | 300 rides: while no signal reaches the phone, and from one end of the tunnel to the other, the chat says nothing, falls and repairs bring nobody, and no cheeky remark and no present is answered or runs out; both are still there afterwards | 1740 to 2512 seconds without a signal in 300 rides of each kind, with 19 to 51 falls and as many repairs there: never heard, no viewers, no answer, nothing run out. On the wild way the dish sometimes finds its satellite for a single step: at most 0.15 viewers and two steps in 300 rides. In the browser: a fall at 426.5 and at 465 metres brings no line in the chat, one at 400 does. The same test with the old signal: heard for 277 seconds, 1345 viewers, 100 answers | PASS |
| N9 hard (headless) | the bot `hand` gets round in 80 to 115 of 300 rides, the good bot in at least 150, whoever never films in none; easy and normal stay in the ranges of L1 | hard: 93 of 300, the good bot 287, whoever never films 0; 200 bored viewers are gone after 8 seconds instead of 6. Easy: 223 on the right way, 244 on the left. Normal: 137 | PASS |
| N10 graphics (headless) | Low and High never change by themselves; Auto never draws more again during a ride; the choice survives a reload; five devices, both languages: nothing covered, nothing scrolls | four made-up computers and a phone, up to 300 seconds each: nothing comes back during a ride, a busy computer has everything again at the next one, a slow one is tried once more and then left alone. Low, High and the sound survive a reload on five devices, and the next ride has them. Both screens, both languages: nothing covered, nothing scrolls. `M` says what it did, and an m in a letter does nothing. The old version fails at the first picture that comes back | PASS |

### Seven repairs from outside (D-065, D-066; written before their code)

Somebody who had never seen the game could not start: that was before it taught while one rides (D-045), and one thing is left of
it, the card has to be read. Somebody else went through the page and the repository from outside and wrote a list. Looked at
in the code, all of it holds: without 3D graphics the page shows a stack on red and no link; the start leads nowhere; zoom is off
everywhere; no Safari has seen the game; nobody has read the Korean; GitHub shows a repository without JavaScript.

| Check | Target | Measured | Verdict |
|---|---|---|---|
| V1 no 3D (headless) | a Chromium without 3D graphics, a PC and a small phone, both languages: what is missing and what helps, in the language of the page; no line of a stack is seen before somebody opens it; the same for a lost graphics card and for any other fault | on a PC and a small phone, both languages: title, what helps, and the technical text folded away, which opens and can be selected. The same page after a graphics card taken away during a ride and after a made-up fault. Before: a red page with a stack, in English | PASS |
| V2 way out (headless) | the start and every error lead to the site the copy stands on, to the code and to the licence; each link is pressed; Enter on a link starts no ride; five devices, both languages: nothing covered, nothing scrolls | site, code and licence pressed on the start screen and on each error page, by mouse or finger and by Enter; no ride started by it. Five devices, both languages: nothing covered, nothing scrolls. The copy on GitHub Pages has no way back, since it is the site | PASS |
| V3 pedals (headless, and looked at) | before the first push both take turns, 0.7 s each; after a push the other one, until the lesson is over; then none. In a picture without the card one sees which one is next, on a PC and on a small phone | both sides in turn, 0.7 s each; after a push the other one; none after the lesson. Looked at on a PC and a small phone with the card covered: the lit one is seen at once | PASS |
| V4 zoom (headless) | two fingers make the start, the end and an error more than 1.5 times as large, and start nothing; the ride that begins then has its normal size, and two fingers change nothing there | two fingers make all three more than 1.5 times as large and start nothing; full screen is left for it; the next ride has scale 1, and two fingers leave it there | PASS |
| V5 Safari's engine (headless) | the WebKit of Playwright with the profile of an iPhone held sideways, and as low as with Safari's bar: start, pedals with a thumb, aim, end and the error page, without a fault in the console, nothing covered | WebKit 26.6, 734 x 343 and 667 x 331, both languages, about 40 s: all of it, without a fault in the console. It found two faults first: the links of the start lay under the pedals, and the end with a checkpoint lost its title and its last links. Not an iPhone: nothing is said about speed, touch, sound or safe areas | PASS |
| V6 Korean (headless) | every sentence of `words.js` stands beside that of `words.ko.js` on one page, and a test fails when the page is out of date | `docs/korean.md`, 199 sentences; the test compares it with the words of today | PASS |
| V7 GitHub's bar | git gives every file of ours the mark that it is neither somebody else's nor generated, and the library keeps its own; after the push the bar begins with JavaScript | `git check-attr`: all 36 files of ours are neither vendored nor generated, the 4 of the library are vendored. The bar itself shows only after the push | PASS, the bar open |

## Fallback plan (pre-written)

If it is only stress: donations and dares stop while something is near on the road, then dares go first. If the voice button is
what people laugh at and the rest is noise: the rest goes, the voice stays.

## Verdict

Verdict: _(fill in after playing)_

