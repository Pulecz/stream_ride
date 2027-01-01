# DESIGN - Stream Ride

> Source of truth for what the game is, why, and what is still undecided. Update by commit, not silent edit. Where the design
> turned out wrong, the wrong text stays, tagged, and `## Reversals` gets a line. Every decision cites its evidence:
> `(R<n>, P<n> PASS, D-nnn, Q-n)`. Unsettled text carries `PROVISIONAL -> P<n>`. An id that is missing here belongs to the time
> before this repository (D-030).

Status legend: DECIDED (D-nnn, date), PROTOTYPE (exists, unvalidated), UNDECIDED (open
question or prototype named), REJECTED (reason), TO FILL (owner input needed).

## 1. Why this exists, honestly

You ride an overloaded bicycle across a small round planet, one hand on the pedals, one on the phone, and you are live the
whole time (D-008). When the stream is boring it dies, and so does the trip (D-012). The joke and the skill are the same
thing: whoever films does not see the pothole.

| closest | same | different |
|---|---|---|
| Content Warning (2024) | only what is in the picture brings views; the battery runs out | horror for four friends; the film is watched afterwards, nothing is steered while filming (R1, R2) |
| QWOPCycle, Bikelancing (jam games) | pedalling with two buttons, and balance | nothing to look at but the road (R4) |
| Pedal Pedal Pedal (demo, 2026-10) | a bicycle that only goes where both hands agree | two riders, a race (R4) |
| IRL Streaming Simulator (prototype, 2025) | a street, a stream, a chat that reacts | shoving and shooting people for views (R5) |

Searches: 2026-12-28, the web, six queries: a game about a streamer who travels by bicycle; the IRL Streaming Simulator; a
round planet in three.js under an open licence with a bicycle; pedalling with alternating keys and taking pictures; and two for
the idea as a whole. Nobody was found who joins pedalling and filming, and nobody again on 2026-12-31 with three more, two of
them for the name (R9). The platform's package repositories were not searched: no package can hold a game like this one. What
was found about patents: R6 to R8.

Why not one of the open three.js runners with a bicycle in it: none that was found is round, has a bicycle and a licence;
the round world is thirty lines here.

Against the whole idea: Content Warning was loved for an evening and called empty by the fifth, and its players say that
filming alone is no fun (R1, R3). This game is played alone.

> **Guardrail:** looking at the phone is a dare. If it is a chore, the game is dead.

> **Guardrail:** nobody is laughed at who did not agree to it (D-016).

## 2. Place in the ecosystem, non-goals

For people who watch streams and people who make them; two minutes in a browser, on the PC or on a phone.

- Everybody may read it and play it (D-038). Its first readers were a small team (D-031).
- The page about it in the wiki "How to make open source games with AI" tells how it was made.
- A bicycle with real physics, if it works, becomes a part that other games may take (D-032).

It will never be: a tool that streams; a game that laughs at a real person's life, home or body; a game about stalking
(D-015); a copy of the look of the games above.

## 3. Owner constraints

- llm_vibecoding_standard governs the process (D-001).
- PC and phone (D-010). 60 frames a second; 16:9 at least, 21:9 wanted.
- Public, with its whole history (D-038). No real streamer, viewer, place or trip stands in this repository or is hinted at
  (D-016).
- GPL-3.0-or-later and CC-BY-SA-4.0 (D-005). Art and words by people (D-018).

## 4. Pillars (design principles)

**If a feature contradicts a pillar, cut it.**

1. **Two hands, two jobs, all the time** (D-008).
2. **Only the picture counts.** What is not in the frame did not happen (D-012).
3. **A fall is a show.** It costs, and it is the best thing on the stream.
4. **Nothing to read but viewers and the phone.** Everything else is seen on the bicycle (D-014).
5. **Silly, never cruel** (D-015, D-016).

## 5. Core loop (domain model)

Second to second: left, right, left, a goat, aim, left, left, too far, right, pothole. Minute to minute: the hill is slow and
wobbly and the signal is best on top; the way down charges the phone and is too fast for filming. A ride: once round the
planet, about two minutes. A trip, later: three or four such days with a stop for gear between them (D-013).

## 6. Architecture

Of the prototypes. The game itself gets its own table when it is built.

| block | location | notes |
|---|---|---|
| rules | `prototypes/02-busy-stream/rules.js` | seeded, 120 steps a second, no drawing; the camera of the phone is computed here, so what pays is what is seen |
| drawing | `world.js`, `figures.js`, `look.js`, `game.js` there | three.js (D-004); the phone's screen is a second camera on the same scene |
| hands | `hands.js` there | keys and mouse, gamepad, touch; all three give pushes and an aim |
| server | `serve.py` there | the folder and ride logs, nothing else; this PC only, or the home network when asked |

## 7. Systems

All numbers are PROVISIONAL -> P2; the ones in force stand at the top of `rules.js`.

### 7.1 Riding (D-008, D-009)

A push turns the pedal by half a turn: it adds speed, and it leans the bicycle to its side. The bicycle goes where it leans.
Above walking speed it rights itself slowly, below it falls over by itself, so a hill is hard and a descent is easy. The same
side twice gives half the speed, since the pedal has to come round. The load sways and adds its own wobble.

**Left and right in turn go straight, in any rhythm (D-035).** A push that changes sides leans by half a turn of the crank,
which is the same for both feet however much the rhythm limps. The bicycle takes a third of a bend by itself, and it is drawn
where it goes, not where the road goes.

### 7.2 The stream (D-012, D-017)

Viewers leak away all the time. A thing in the picture pays by its size, by how near it is to the middle and by how new it is;
being filmed wears it out, and the second goat is worth less than the first. Without signal or battery nothing pays. The chat
says what it sees.

### 7.3 Things on the road

Goats, one of which crosses; the sunset; a puddle that splashes the lens; fans who step in front of you for a selfie; bowls
of soup on a table. Potholes are not worth filming. Riding into a pothole, a goat or a fan is a fall.

### 7.4 The planet (D-011)

About 80 m from the middle to the ground: the road runs once round it, about 500 m, with bends and one hill. Things come up over
the edge of the world four seconds before you reach them. The view turns a third of the way with the phone.

### 7.5 Gear (D-014; UNDECIDED -> P3)

Five places on the bicycle: spare phone, battery, satellite dish, rain cover, repair kit, tent, food, a useless souvenir. The
load moves the balance of 7.1.

### 7.6 A busy stream (D-021, D-022; PROTOTYPE -> P2)

- **The voice.** One button. After a donation or subs it says thank you: the quicker, the more viewers; too late, and a few
  leave. At any other time it screams back at the chat: that pays most right after a cheeky line and less each time in a row, it
  makes the bicycle wobble, goats run off the road and fans jump aside. A goat that ran away cannot be filmed.
- **Dares.** The chat asks for one thing, with a clock. Done brings viewers, not done costs nothing. Never anything cruel.
- **Surprises.** The tunnel is why there is no signal behind the hill. Rain sits on the lens until the phone is moved quickly. A
  goat jumps on and rides along until a scream or a fall.
- **One at a time.** Dare, donation and surprise take turns; the seed decides which.
- **Every push does something.** A quick one gives less speed and less lean, never nothing.
- **The first 100 metres** have no holes, nobody steps in front of you, and balance alone cannot fell you.
- **Score:** the most viewers at one moment, plus those still watching on arrival.

### 7.7 The idea pool

Not built, each with its cost. New ideas go in here first:

| idea | cost | against it |
|---|---|---|
| aim by turning the real phone in your hand | S to M | browsers give the movement only to https pages; the screen turns away from the eyes |
| the five best seconds as a clip at the end | M | recording in a browser differs by browser |
| two players, one pedals and one films (R3) | M | useless alone |
| hearts and laughing faces fly up from the phone, more of them the more people watch | S | on a small phone they cover the picture |
| save the four best pictures as one | S | a picture of a game without its sound says little |
| a goat falls asleep on the dish, and there is no signal until it is gone | S | one more thing that takes the signal away; first see whether the dish is understood |
| a taped wheel pulls to one side | S | after the steering fault of 2026-12-31 nobody would believe that it is meant |
| gear falls off and has to be fetched | M | riding back is no fun on a round road |
| a second country | L | one road has to be fun first |
| the chat gets faster with the crowd | S to M | needs many more lines, and people write them (Q-3) |

### 7.8 More on the road, never the same twice (D-025 to D-029; PROTOTYPE -> P2, second round)

- **Brake.** Held, not tapped. It stops the bicycle within about five metres from normal speed. Leaning while braking wobbles
  more.
- **A road that is drawn.** The seed draws which events come, where and in what order. The page hands over what the last ride on
  this device had, and that comes last in the deck. One event at a time stays the rule; the finish is in every ride.
- **Events that ask for the brake:** a train at a crossing, a flock of sheep, a bowl of soup that is eaten, the hut some time
  after it, the dare to stand still. **Events that ask for the phone:** a viewer on a scooter from behind, a UFO that takes a
  goat, a rocket. **Events that ask for the pedals:** a side wind, the dare to go fast.
- **The hut:** door closed, a card "be right back". Whoever does not stop leaves a green cloud behind, and the chat has
  something to say.
- **Nothing hides what is asked for.** Where a rocket starts is known when the ride begins, and nothing high stands between it
  and the road. Filming it counts once it is above the hedge (7.10). Soup can be eaten from anywhere on the road.
- **Length:** once round is about 650 m, about three minutes.
- **Look:** comic. Dark outlines round everything that lives or moves, shadows from the sun, a sky that turns to evening with
  stars, windows and lamps that light up, grass in the wind. All of it shapes and colours in code (D-018). A slow computer
  gives up sharpness first, then shadows, then outlines, then every second picture of the phone. A phone draws 60 pictures a
  second and that small one every second time from the start, and gives up shadows, then outlines, then sharpness (D-036).

### 7.9 A bicycle with real physics (D-032; UNDECIDED -> S1)

Today the bicycle is a few sums along the road: speed, lean and sway, about 60 of the 509 lines of `rules.js`. It cannot leave
the road, jump or tumble over a goat. S1 asks whether one that can is possible and fun, in Godot 4.8 with Jolt at 120 steps a
second: one body, two wheels in line that each feel the ground with a ray, and a balance that helps the rider and can fail.

The bar, written before any code. The session that builds it may make the numbers stricter, never softer.

| check | target |
|---|---|
| W1 it stays up (headless) | even pedalling on flat ground at 2, 5, 10, 20, 40 and 60 km/h: no fall in a minute, lean under 15 degrees |
| W2 it can fall (headless) | three pushes on one side at walking pace, or a lean over 50 degrees: it lies on its side and slides, within 3 s |
| W3 brake (headless) | from 30 km/h to a stop, upright, 20 times: no fall, no turn of more than 10 degrees |
| W4 landing (headless) | dropped from 1 m at 20 km/h: rolls on, and shakes less than 2 degrees after half a second |
| W5 cost (headless) | eight of them at once: under 1 ms for each step of the physics on the owner's PC |
| W6 fun (owner) | the owner rides it with a gamepad on an empty plane with one ramp and does not want to stop |

If W1 to W5 hold and W6 is a yes, it is written again as a small part under the MIT licence. If not, the bicycle stays as it is.
In a browser Godot needs 39.5 MB for the engine alone, 10.1 MB compressed (template of 4.7.2, measured 2026-12-28), against
2.4 MB for this whole game, and the site that shows it forbids WebAssembly today. So S1 is no move of the game (Q-6).

### 7.10 What the twelve rides showed (D-033, D-034; PROTOTYPE -> P2, third round)

- **What pays is what is seen.** A rocket pays as soon as it is above the hedge. A thing that a nearer one covers pays nothing.
  Whoever films behind them stretches the arm, so that the goat on the bags fits into the picture.
- **The best moments** are the best framed ones, and what is far away is brought nearer. No sunset without a sun.
- **Places move.** Every place on the road lies up to 15 metres elsewhere in each ride, and five holes lie anywhere. The first
  place has no hole, and the sharpest curve, which was there as well, is a little softer.
- **The scooter pushes nobody.** Whoever films it is paid. Whoever ignores it is overtaken, with a wave. Whoever screams sends
  it away, and that is right as well.
- **A fall is seen.** The dust is small and rises beyond the bicycle, not between it and you.
- **An album.** The best picture of each kind stays on the device from ride to ride, with an empty frame for what nobody has
  filmed yet. The frame does not say what is missing. Best is what brought the most viewers. Nothing is sent, and a browser
  that keeps nothing shows the pictures of this ride.

### 7.11 Repairs, spare phones and a second way (D-039 to D-045; PROTOTYPE -> P2, fourth round)

- **The first metres teach.** The start screen is a title and one line. Then one card at a time says what to do, and it stays
  until it was done: pedal, aim at the goat, say thank you, brake, scream. Nobody leaves the stream in the first 100 metres.
- **Phones are lives.** There are three. Each survives one fall and dies with the second. The second phone is old and its
  picture coarse. The third is a tablet and hides half the road. When it is broken, the ride is over.
- **Power is one store**, three battery banks on the bicycle, each with a light. They feed the phone and the dish. Fast riding
  charges them a little. All empty: the picture is dark until something is charged.
- **The rescue.** Once in a ride, when somebody is nearly lost, a viewer throws them a full bank and brings some friends. Only
  for whoever has shown them something; else it would carry people round who never film.
- **Duct tape.** After a fall something hangs loose. Left, right, left, right winds the tape, while the other hand can film it,
  and that pays well. A scream says "good enough", and then the part drops off again a little later. The tape stays to be seen.
- **The crossing.** Behind the tunnel the road parts for about 120 metres. The side one rides on decides. The safe way has
  signal and next to nothing to film. The dangerous one has more holes and no signal but that of the dish, and something lives
  there that is met nowhere else.
- **The dish** on the bags finds its satellite while the bicycle is upright and there is power. It needs a lot of it.
- **Today's road** is the same for everybody and changes at midnight UTC. The end screen offers the same road again, another
  one, and a text to send to a friend. There is no table, and nothing is sent.
- **The end screen leads on:** what changed, how the game was made, the wiki on making one, and the code once everybody may read
  it. A copy says in `place.js` what lies beside it; what is not there has no link. "Feedback" takes up to 1,000 letters where a
  program answers, and says before "Send" who reads them and that an answer can be published.

### 7.12 A normal player arrives (D-046 to D-048; PROTOTYPE -> P2, fifth round)

- **Three of four.** Somebody who films late and beside the mark gets round in about three of four rides. A bot rides like that,
  made after real rides; the bot that does everything well only says that the game can be won. Whoever never films still loses.
- **Four checkpoints,** at 100, 235, 366 and 512 metres: behind the lesson, on the hill, behind the tunnel and before the
  crossing, behind the crossing. A flag stands there. When the stream dies, a new one starts at the last flag, at once.
- **A new stream** begins with what somebody had at the flag, but with at least 100 viewers, one full bank and a phone that
  works. It is a copy of the ride as it was, so dying gains nothing. Nobody leaves in its first second, and somebody may help
  once more, but only whoever has filmed something since the flag. The pictures, the falls and the best number stay. The end
  screen, the list and the text for a friend say how many new streams a ride took.
- **Nothing waits for the toilet.** Where it cannot stand, the growling belly waits, and everything else goes on.
- **The tape is filmed by itself:** while somebody winds, the phone turns to it, and then back to where the hand points.
- **The dish** needs half as much power, and nobody leaves faster in the tunnel than elsewhere. Boredom drives away more of them
  than before. The second fall and the second repair pay much less than the first, or falling would replace filming.

### 7.13 Harder, and three crossings (D-051 to D-053; PROTOTYPE -> P2, sixth round)

- **Three levels.** Easy is the game of 7.12. On normal a new stream keeps half of the viewers, and boredom drives away more of
  them. On hard there are no flags and more holes, people are bored sooner, and a present can come while something else goes on.
  The road is the same on all three, apart from the added holes, so today's road stays one road. Each level has its own list.
- **The crossing speaks first.** Its card comes at least four seconds before the road begins to part and stays until somebody
  has chosen. Nothing new begins shortly before it, and what still runs then is called off without costing anything.
- **Three crossings,** the dangerous way always on the left. Before the hill: the road with the trucks. They come from behind,
  their wind pushes aside and then pulls along, so it is the fast way, on a path at the edge that is hardly wider than the
  bicycle. Whoever leaves it is honked into the ditch; nobody is run over. Behind the tunnel: the way of 7.11. Before the
  finish: the market street, where everything is worth filming and everybody is in the way, with a band at its end.
- **Right is not always empty.** Beside the trucks and beside the market the usual things happen; only behind the tunnel the
  safe way is as dull as it says.
- **Length:** 848 m, so that what happens has room before each crossing. The flags of 7.12 stand at 100, 294, 476 and 628 metres
  now: behind the lesson, behind the trucks, behind the tunnel and behind the wild way.
- **A truck is worth half as much from the safe road.** Otherwise the safe road brought more viewers than the one beside them.
- **From the safe road nobody films the band:** it plays behind stalls and bushes. People and bowls on the other road stick out
  above them and can be filmed.
- **People in the market street step out faster** than elsewhere, 1.2 metres a second instead of 0.75. After D-056 the left way
  was a little too easy.
- **The aim is learnt on both sides** (D-055). The goat walks on the left until the phone has held it for two seconds, then runs
  round to the right for two more, with a bar that fills. Its picture is worth an eighth, or learning again would bring the best
  scores. From the sign of a crossing to its end a lesson waits. Nobody leaves while somebody learns, up to the first crossing.
- **"Show me how"** on the start screen teaches once more, for whoever has learnt it on this device already.
- **Without a signal nobody hears or sees the rider** (D-056): in the whole tunnel, on the wild way without the satellite, with
  empty banks. No line in the chat, no viewers for anything, and what somebody waits for waits on. One viewer may still throw a
  bank. In the tunnel only three quarters of those leave who would leave elsewhere, since it is 7 metres longer for the phone.
- **Animals turn by where they went in the last tenth of a second,** never by what moved since the last picture, and only so
  fast. A goat behind the road shakes once, then looks at the rider. Every third goat sets out early enough to be seen doing it.
- **Graphics** (D-058) are Auto, Low or High, sound is on or off, both by a button on both screens, both remembered. The buttons
  stand in the corner of the start screen, since a tap in its middle starts the ride. Auto takes nothing back during a ride.
- **Feedback** (D-054) is a button in every copy: a program on the site, a form on GitHub, a file on the PC of whoever makes the
  game. "Challenge a friend" opens the share menu on a phone; elsewhere it copies the text and shows it.
- **Nothing goes wrong without a sentence and a way out.** Without 3D graphics, when the graphics card is taken away, and after
  any other fault the page says in its own language what happened and what helps. What a programmer needs lies folded below.
  Start and errors lead back to the site the copy stands on, to the code and to the licence.
- **The pedals show which one is next** as long as pedalling is being learnt: both take turns until the first push, then
  the other one lights up each time. Whoever looks at the road or reads the chat misses the card at the top.
- **Two fingers enlarge every screen except the ride** (D-065). When a ride begins, the page has its normal size again.
- **The Korean is open to be checked** (D-066): one page shows both languages side by side.

### 7.14 The new version: a tour of five planets (D-059 to D-064; BUILD -> M1)

Written fresh in `game/`, with the prototype's numbers and without its code (`REWRITE.md`).

- **A tour.** Five planets with invented names: flat land with canals and windmills, the seaside, islands with long bridges,
  the cold north, the big city at night. Each has one rule that changes how one rides, a short cut among trucks on a narrow
  path, and three stars. Two planets are open, stars open the rest. Easy, normal and hard on each. One can ride a single
  planet, close the page and go on another day. Cups hold planets together. Later the same five planets as a career over
  several days.
- **Planet by planet.** The next one comes when the last one is good, the second only when three people who did not make the
  game have ridden.
- **The look** comes from free packs that people made (CC0), all under the same outline and shading. Where no pack has a
  thing, it is a shape made in code.
- **The chat** is a text file, one line for each comment, and anybody can add some on GitHub.
- **The voice** is recorded by whoever plays: a scream, a thank you, a "good enough", a fall. It stays on the device.
- **With others:** a friend's ride as a ghost, sent as a link, and a table of the day with drawn names, where each entry carries
  its ride, so that anybody can watch it and a server can ride it again.
- **Also in:** a raid, a postcard at the end, hats, bells and paint. Later: gear, a clip of the best seconds, music that follows
  what happens. Open: police, a rival, thieves, stream titles, a sponsor, a chat that votes, two people on one bicycle.

**First, one small ride** on the flat land, about two minutes:

- pedals, steering, phone, chat, scream and thank you, falls, one battery, three difficulties; a goat, sheep, fans, a windmill,
  a party on a houseboat and the sunset to film.
- **One crossing at the big canal.** Right: the long way over the bridge for cars, safe and dull. Left: a drawbridge that
  opens while one rides up to it. Fast enough, and the bicycle flies over the gap. Whoever brakes at the barrier waits, and
  meanwhile the houseboat goes through, which is worth filming. Too slow for the one and too fast for the other ends in the
  canal, and a boat pulls the rider out.
- **Three stars:** for getting round, for enough viewers, for filming while one flies.
- In it from the first day, since the prototype had to learn it: pedals that show which one is next, a sentence and a way
  out when something goes wrong, and zoom outside the ride (7.13).
- Not in it: lesson, album, duct tape, spare phones, presents, checkpoints, feedback, Korean, map, voice, playing offline.

| Check | Target |
|---|---|
| J1 same ride (headless) | 20 rides end with exactly the same numbers in Chromium, Firefox and Node |
| J2 size | a ride can start after at most 4 MB |
| J3 speed | one picture takes at most 2.5 ms on the PC on which the prototype takes 1.4 to 1.7; on the phone no more late pictures than the prototype: under 1 percent when cool, under 2.5 when hot |
| J4 balance (headless) | of 300 rides the bot `hand` gets round in 210 to 250 on easy, 120 to 170 on normal, 80 to 115 on hard; whoever never films in none |
| J5 bridge (headless) | of those who try the jump the good bot makes at least 8 of 10, the bot `hand` 4 to 7; whoever waits loses nobody as long as they film the boat |
| J6 the owner | wants to ride it again, and likes the look at least as much as the prototype's; if not, it ends here |

## Scope ladder

In this order; no step before the one above is fun.
1. P1: one hill, one phone, five things to film. 2. P2: a busy stream (voice, donations, dares, surprises), played by the team.
   3. P3: five places for gear. 4. A trip of three days with food and weather. 5. The chat with words written by a person, and
   mascots (D-016).

## Prototype ladder

Pre-registered before any prototype runs; rows are rewritten to verdicts, never deleted.
Full kill criteria live in each `prototypes/NN-slug/README.md`; this is the summary.

| P | question (one sentence) | tests R | settles | kill criteria (summary) | status |
|---|---|---|---|---|---|
| P1 | Is it funny to pedal and film at once, or only stressful? | R1, R3, R4 | Q-1, Q-2 | FAIL if the owner does not laugh once in the first five minutes, or does not start a third ride without being asked, after one round of repairs (D-019) | PASS |
| P2 | Is it still funny when more happens at once, and for people who did not make it? | R1, R3 | Q-2, Q-3 | FAIL if nothing new makes the owner laugh, or if fewer than half of the team members who try it ride three times (D-021) | running |

Status is one of `planned`, `running`, `PASS`, `FAIL`, `KILLED`. `settles` names a `Q-n`.

## Measured results

- P1: 2026-12-28, bots and browsers without a window; and the owner's first ride (journal 0000).

| what | number |
|---|---|
| who only pedals, never films | 0 of 300 get round; the stream is dead after 55 s on average |
| who films and steers, reaction 250 ms | 270 of 300 get round, 110 s, 1.14 falls a ride |
| who only watches the phone | 57 of 300 get round, 2.73 falls a ride |
| who does nothing | the stream is dead after 32 s |
| a rhythm off by 15 percent, flat road, one minute | no fall on 20 seeds, worst lean 0.35 of 0.75 |

Found while tuning: below walking pace nothing may fell the rider. Most second falls came at 1 to 2 m/s right after the first
one, against the same goat or hedge, which punishes without being funny. The slow bicycle now only stops.

- P2: 2026-12-28, bots and browsers without a window; the owner rode it once on the PC, 142 s, no fall. Second
  round the same day, again only bots and browsers (journal 0000); its numbers stand in the README of P2. Third
  round 2026-12-30 (journals 0003, 0004). Fourth round from 2026-12-31 on, before anything is public (D-039).
- P2, fourth round, the owner's three rides on 2026-12-31, all on the road 20818: dead at 454, 582 and 424 m, best 222, 210 and
  181 viewers, falls 1, 3 and 0. They brought in 4.4 to 5.1 viewers a second, the bot on the same road 9.6; about 6 leave.

| what | number |
|---|---|
| who never films, silent or shouting | 0 and 0 of 300 get round |
| who films, steers, thanks and takes dares | 280 of 300 get round, 110 s, 1.00 falls a ride, score mostly 990 to 1590 |
| who only watches the phone | 2.68 falls a ride |
| who hammers a pedal every 0.2 s, 41 percent on the same side | no fall in a minute on 20 seeds, worst lean 0.74 of 0.75 |

Found while tuning: a voice that pays a fixed number of viewers replaces the camera (262 of 300 got round without filming). It
now pays a part of those who watch, and only while the phone has shown something lately.

## Milestones

| Milestone | Goal | Fun oracle | Fail branch |
|---|---|---|---|
| M1 | one small ride on the flat land, in the look of the new version (7.14, J1 to J6) | the owner wants to ride it again and likes the look at least as much as the prototype's | no more is built; another look, or the prototype stays the game |

## Walkthroughs

Build phase: groups of built features the owner asked to walk (play) by hand, on test copies
(rule 38); the verdict on a prototype stands in its README. Status: `waits on T-nnn, ...` /
`ready` / `walking H-n` / `passed YYYY-MM-DD` / `failed YYYY-MM-DD, waits on T-nnn, ...` /
`dropped YYYY-MM-DD (D-nnn)`. Each group's jobs (rule 4's steps: the action first, the text to
type alone in a fenced block, "you should see:") and its pass line go below the table.

| id | status | what it walks | test copies and config |
|---|---|---|---|

## Risk register -> spike targets

Risks a feel prototype cannot settle (a library, a platform, a performance claim) get a spike
`Sn` in `spikes/`. Blocks is a milestone id or `-`.

| Risk | Spike | Who runs | Blocks |
|---|---|---|---|
| Two pictures of the same world per frame are too much for a phone | none: P1 logs its own frame times (its check A7), on the PC and on the phone | the owner, by playing | - |
| A bicycle on two wheels with an assisted balance shakes, tips over or feels numb under real physics (7.9) | S1 | the session W1 to W5, the owner W6 | - |

## Research program

`RESEARCH.md` (claims `R<n>`) carries what was found, section by section;
TASKS rows run it, one source at a time. Verdicts go into DESIGN as D-rows through RESEARCH
`## Bottom line`.

## Open questions ledger (LIVING)

Line shape: `- **Q-n** OPEN, owner | session - question. Lean - current position. Evidence -
what settles it (-> P<n> | -> owner | -> R search | -> M<n>). Refs - R<n>, P<n>.`
`owner` needs the owner's call; `session` is the session's call unless the owner vetoes. A
question leaves `### Open` only by a ruling: the line moves to `### Resolved` as `- **Q-n**
RESOLVED <date> by <P<n> PASS|FAIL|KILLED | owner | R<n>> -> D-nnn, journal NNNN` or
`REJECTED <date>: <reason>`. Reversals are new lines, never edits in place.

### Open

- **Q-2** OPEN, owner - Which is the real home of this game, the PC or the phone? Lean - both, one gets the care. Evidence - ->
  P2, the owner and the team play both. Refs - P1.
### Resolved

- **Q-1** RESOLVED 2026-12-28 by P1 PASS -> D-020, journal 0000. The pedals steer well enough; the road does not have to help.
- **Q-1** RESOLVED anew 2026-12-31 by owner -> D-035, journal 0005. They did not: an uneven rhythm drifted. The road now
  helps a little.
- **Q-3** RESOLVED 2026-12-31 by owner -> D-063, journal 0021. Anybody: the chat becomes a text file to which people add lines
  on GitHub. What stands there today stays marked PLACEHOLDER until somebody has written better.
- **Q-6** RESOLVED 2026-12-31 by owner -> D-060, journal 0021. Not now. Godot is measured against the browser when something
  more demanding is built.
- **Q-5** RESOLVED 2026-12-31 by owner -> D-038, journal 0017. The name stays Stream Ride. No game with that title was found
  (R9); the registers of trade marks were not searched.

## Decisions ledger (LIVING, append only)

One row per ruling; ids never reused. Superseded rows stay, marked `superseded by D-mmm`.

| id | date | decision (one line) | section | from (Q-n / O-n / Sn / RESEARCH ref) |
|----|------|---------------------|---------|-------------------------------------|
| D-001 | 2026-12-28 | Follow llm_vibecoding_standard at the version stamped in CLAUDE.md. A prototype `P<n>` has one question and a bar that stand in its README before any code, and it is thrown away after its verdict; research claims are `R<n>` | 3 | the owner, 2026-12-28 |
| D-002 | 2026-12-28 | Class: later. Not public now; only the owner rules a project public | 3 | the plan of 2026-12-28, approved by the owner |
| D-003 | 2026-12-28 | Engine of the first prototype: the browser. Plain JavaScript modules, no build step, no package manager; the rules in a file without drawing, tested with `node --test` (Node 26). An open engine and open browsers, so never-dies rule N9 needs no way out. Ruled out: Godot's web export (tens of megabytes and WebAssembly, which the server that may show it later forbids) | 6 | the owner, 2026-12-28 |
| D-004 | 2026-12-28 | Dependency: three.js 0.188.0 (MIT), its two files `three.module.js` and `three.core.js` copied unchanged into the prototype with the licence, the archive checked against npm's sha512. Tests only: playwright 1.63.0 and selenium 4.55.0 through `uv run --script`, with the system's Chromium and Firefox. The server is Python's standard library | 6 | the plan of 2026-12-28, approved by the owner |
| D-005 | 2026-12-28 | Licence: code GPL-3.0-or-later (`LICENSE`); documents, data and assets made for the game CC-BY-SA-4.0 (`LICENSE-CONTENT`) | 3 | the plan of 2026-12-28, approved by the owner |
| D-006 | 2026-12-28 | An original game that follows no other one. Never used: names, looks, sounds and texts of the games in section 1 | 1, 2 | the plan of 2026-12-28, approved by the owner; R1, R2 |
| D-007 | 2026-12-28 | superseded by D-038: "Stream Ride" is a codename, never a public title | 1 | the plan of 2026-12-28, approved by the owner |
| D-008 | 2026-12-28 | One hand pedals, the other aims the phone, both all the time. The signal to stream is always a must | 1, 7.1 | the owner, 2026-12-28 |
| D-009 | 2026-12-28 | The pedals steer: every push on A leans the bicycle left, every push on D leans it right; an even rhythm goes straight, two on one side make a curve, too many make a fall | 7.1 | the owner, 2026-12-28 |
| D-010 | 2026-12-28 | Playable on a phone from the first prototype: held sideways, left thumb pedals, right thumb aims. A gamepad too, with the shoulder buttons and the right stick | 3, 7.1 | the owner, 2026-12-28 |
| D-011 | 2026-12-28 | 3D on a small round planet, seen from behind the bicycle | 7.4 | the owner, 2026-12-28 |
| D-012 | 2026-12-28 | Viewers are the only life. Only what is in the picture brings them, new things more than old ones | 7.2 | the owner, 2026-12-28 |
| D-013 | 2026-12-28 | One trip is about ten minutes, in three or four short days. The first prototype is one ride of about two minutes | 5 | the owner, 2026-12-28 |
| D-014 | 2026-12-28 | All gear is visible on the bicycle, no menu. Not in the first prototype | 7.5 | the owner, 2026-12-28 |
| D-015 | 2026-12-28 | Stream snipers are comic: they want a selfie and are in the way, never frightening | 2, 7.3 | the owner, 2026-12-28 |
| D-016 | 2026-12-28 | The figure on the bicycle is neutral, and it is one file. Later a person draws figures, and everybody can bring a mascot of their own. No real person is played, named or hinted at without their yes | 2, 3 | the owner, 2026-12-28 |
| D-017 | 2026-12-28 | Chat is made up first, a real one comes later. It answers to what is in the picture | 7.2 | the owner, 2026-12-28; R3 |
| D-018 | 2026-12-28 | Art, sound and the words players meet are made by people. Until then: boxes and circles, tones made in code, and chat lines marked as placeholders | 3 | the plan of 2026-12-28, approved by the owner |
| D-019 | 2026-12-28 | P1's bar: the idea is dropped if the owner does not laugh once in the first five minutes, or does not start a third ride without being asked. One round of repairs is allowed before the verdict | Prototype ladder | the owner, 2026-12-28 |
| D-020 | 2026-12-28 | P1 passes. The owner laughed and wants to ride again, on the PC; the log holds one finished ride, so the third ride of D-019 is the owner's word. The pedals stay the steering (Q-1), and every push has to do something, since 191 of 526 did nothing | 7.1 | the owner, 2026-12-28; P1; journal 0000 |
| D-021 | 2026-12-28 | P2 is a busy stream: surprises, dares, donations, the best pictures at the end, an easier start; gear moves to P3. Bar: D1 something new made the owner laugh, D2 at least half of the team members who try it ride three times. Against it: more at once can turn the fun into stress, so only one of them runs at a time | 7.6, Prototype ladder | the owner, 2026-12-28; the bar is the session's, in the approved plan |
| D-022 | 2026-12-28 | One voice button: thank you after a donation or subs, a scream back at the chat at any other time. Donations are made up and silly: no real money, no real names, no brand of a streaming site | 7.6 | the owner, 2026-12-28 |
| D-023 | 2026-12-28 | Scores stay on the device: the ten best rides in the browser's own store. The copy on the site sends nothing and has no test bots; only `make play` writes logs, on the owner's PC. Ruled out: a table for the team, which needs a program on the server | 7.6 | the owner, 2026-12-28 |
| D-024 | 2026-12-28 | P2 goes onto the site behind the team's login, by the owner's own upload, with the neutral figure. English and Korean, by the browser's language, with a switch; Korean stands in one file, `words.ko.js`, which is therefore not ASCII. The page finds out itself whether it is a phone or a desktop, by the main way of pointing. The chat stays in English placeholders (D-018) | 7.6 | the owner, 2026-12-28 |
| D-025 | 2026-12-28 | P2 gets a second round in its own folder, with a bar of its own (E1 to E8, D3), written before the code. Ruled out: a third folder with a third copy of three.js | 7.8, Prototype ladder | the owner, 2026-12-28 |
| D-026 | 2026-12-28 | A brake that is held: S or arrow down, the left stick pulled back or the lower arrow, a second round button on the phone. Against it: it makes a safe ride safer, so the new events bring the trouble | 7.8 | the owner, 2026-12-28 |
| D-027 | 2026-12-28 | New events: train at a crossing, viewer on a scooter, flock of sheep, UFO and rocket, eat then toilet, finish with fireworks; from the session a side wind and the dares "stand still" and "go fast". Which ones come, where and in what order is drawn anew for each ride. Ruled out by the owner: a jump ramp, a zone where filming is forbidden. The hut is one word in one list and can go | 7.8 | the owner, 2026-12-28 |
| D-028 | 2026-12-28 | The look is comic: outlines, real shadows, evening light, all from simple shapes in code until people make the art (D-018). Order in which a slow device gives things up: sharpness, shadows, outlines, every second picture of the phone | 7.8 | the owner, 2026-12-28 |
| D-029 | 2026-12-28 | Once round is about 650 m, about three minutes, towards the ten minutes of D-013. The list of best rides starts anew, since the numbers are not comparable; the old list stays in the browser unread | 7.8 | the owner, 2026-12-28 |
| D-030 | 2026-12-28 | The game gets this repository, with one first commit. What came before stays with the owner; journal 0000 tells what matters of it. Phases, gates and engine skeletons of the old process are left out, since most of them were empty. Against it: a reader cannot see how a number came about | 3 | the owner, 2026-12-28 |
| D-031 | 2026-12-28 | A small team reads and plays before the public does: the code behind a login, with a private copy on GitHub that takes the issues. What stands here is written for them, and `make readers-check` refuses what is not theirs. The licence stays the GPL (D-005): whoever has the code may pass it on, so "not public yet" is a request to the readers | 2, 3 | the owner, 2026-12-28 |
| D-032 | 2026-12-28 | A bicycle with real physics is tried first, as spike S1 in Godot, before anything of the game moves there. If it passes, it becomes a part under the MIT licence for any game. Ruled out for now: the whole game in Godot, which would load slowly and gain no physics by itself | 7.9 | the owner, 2026-12-28 |
| D-033 | 2026-12-30 | P2 gets a third round before the team rides: best moments that show what they name, places that move, a fall that is seen, and an album that stays on the device. Its bar is F1 to F6, written before the code. Against it: an album is a reason of its own to ride again, so D2 says less about whether it is funny. Ruled out for now: a crowd that is seen, a start by riding, a faster chat (7.7) | 7.10, Prototype ladder | the owner, 2026-12-30, from journal 0002 |
| D-034 | 2026-12-30 | The viewer on the scooter pushes nobody, and to scream them away is right. It keeps D-015: comic, never frightening. Against it: whoever does nothing loses nothing, which no other event allows | 7.10, 7.8 | the owner, 2026-12-30, from journal 0002 |
| D-035 | 2026-12-31 | Left and right in turn go straight in any rhythm: a push that changes sides leans by half a turn of the crank and not by the last pause. The bicycle takes 0.3 of a bend by itself and is drawn where it goes. Changes D-009 and the answer to Q-1. Ruled out: 0.6 of a bend, with which whoever never looks at the road gets round in 222 of 300 rides. Against it: with 0.3 it is still 176, before it was 99 | 7.1 | the owner, 2026-12-31, after riding; POSTMORTEM 2026-12-31 |
| D-036 | 2026-12-31 | On phones: 60 pictures a second, the picture in the picture every second time, and shadows, outlines, sharpness go in this order; what went comes back after calm seconds. Changes the order of D-028 for phones. Ruled out: fewer points first, which gained nothing on a hot Pixel 8a (45 instead of 47 percent late). Against it: the small picture is less smooth, on cool phones too, and one phone was measured | 7.8 | the session, from G11 |
| D-037 | 2026-12-31 | A changelog for players, `CHANGELOG.md`, in plain words and newest first, beside the game and not in it. Ruled out: a page in the game, which nobody opens between two rides. Against it: one more file to keep; `CLAUDE.md` names it | - | the owner, 2026-12-31 |
| D-038 | 2026-12-31 | The repository becomes public after this round, with its whole history, under the name Stream Ride. D-016 stays as it is: the figure is neutral, and nobody real is named. A quick scan and a read-through, no stamp of a review. Ends D-002 and the "not public yet" of D-031. Ruled out: a fresh repository without history, since every commit was written for readers. Against it: a clone cannot be called back | 2, 3 | the owner, 2026-12-31 |
| D-039 | 2026-12-31 | P2 gets a fourth round before it is public: 7.11, with G1 to G11 as its bar, written before the code except where the README says so. Ruled out: S1 first, which nobody waits for. Against it: one outsider has played, and got stuck; more to do does not answer whether it is fun, G9 does | 7.11, Prototype ladder | the owner, 2026-12-31 |
| D-040 | 2026-12-31 | Three phones, each worse, and one store of power in three banks for phone and dish; once in a ride a bank as a present for somebody who is nearly lost. Before: four falls end the ride. Ruled out: a bar of health, which says nothing on a stream. Against it: six falls are more than four, so the road has to be harder | 7.11 | the owner, 2026-12-31 |
| D-041 | 2026-12-31 | Duct tape after a fall: the pedals wind it, a scream says "good enough". Ruled out: a key of its own, and a short game apart from the road. Against it: a fall takes longer | 7.11 | the owner, 2026-12-31 |
| D-042 | 2026-12-31 | One crossing behind the tunnel with a safe and a dangerous way; the side one rides on decides. The dangerous one has something that is only there, and signal only from a dish that works while the bicycle is upright and has power. It is called "dish", with no maker's name. Ruled out: a menu at the crossing, and a second road round the planet. Against it: whoever does not see the sign has chosen without knowing it | 7.11 | the owner, 2026-12-31 |
| D-043 | 2026-12-31 | Today's road, the same for everybody, from midnight UTC on; at the end the same road again or another one, and a text to copy. It is drawn from the full deck and not from what the device had last. Ruled out: a table of everybody's scores, which needs a server (D-023). Against it: whoever knows the road rides it better, so the text says which try it was | 7.11 | the owner, 2026-12-31 |
| D-044 | 2026-12-31 | A button "Feedback" at the end, where the site has a program that takes it: up to 1,000 letters, without a login or a name, sent only by a press on "Send". Changes D-023, by which the copy on the site sends nothing. Where no such program answers there is no button. Against it: strangers can write anything | 7.11 | the owner, 2026-12-30, by handoff |
| D-045 | 2026-12-31 | The game teaches while one rides, one card at a time, and nobody leaves the stream before 100 metres in any ride. It replaces "Try all five once". Ruled out: a ride of its own for learning, which people skip as well. Against it: in the hundredth ride the first 100 metres are too easy | 7.11 | the session, from the first ride of somebody who did not make the game; the owner approved the plan |
| D-046 | 2026-12-31 | The balance is set by a bot that rides as well as a real person, made after the logs of real rides: it gets round in three of four rides. Changes G3, by which the best bot had to fail on the dangerous way in every fifth ride. Ruled out: every second ride, since the first two or three would be lost; nearly always, since then somebody who never films gets round as well; a slider for the player, not now. Against it: it stands on three rides of one person, and whoever is good arrives nearly always | 7.12 | the owner, 2026-12-31 |
| D-047 | 2026-12-31 | Four checkpoints; after the end of a stream a new one starts at the last flag, from a copy of the ride. Ruled out: a number of tries, since the ride is short; going on where one died, since that is where it was lost. Against it: dying gets cheap, and that a boring stream dies is the point of the game. If nobody minds it any more, the flags go further apart | 7.12 | the owner, 2026-12-31 |
| D-048 | 2026-12-31 | The phone films the duct tape by itself while somebody winds. Changes D-041, by which the other hand films it. Ruled out: an arrow to the edge of the screen, one more thing to read right after a fall. Against it: the second hand has nothing to do for two seconds | 7.12 | the owner, 2026-12-31 |
| D-049 | 2026-12-31 | On a computer the page draws everything again when drawing less has not made a frame at least 8 percent faster, and what went after a real load comes back, each time after a longer wait. Changes D-028 for computers; phones stay with D-036, since less drawing cools them. Ruled out: never drawing less on a computer, since a weak one needs it. Against it: a weak computer whose frames are late for two reasons may get the full picture and stay jerky | 7.8 | the session, from the owner's logs of 2026-12-31 (C8) |
| D-050 | 2026-12-31 | GitHub Pages shows the game to everybody, with the wiki beside it, from the branch `gh-pages`; `make pages` fills it from committed files and pushes nothing. There the end leads to the change log and the code on GitHub, and there is no feedback button, since GitHub runs no program that takes a text. Ruled out: an action of GitHub that builds it, since the wiki is built elsewhere and nothing should appear before the owner pushes. Against it: two places to keep up to date, the site and this one, and the branch grows by up to 2 MB each time | 2 | the plan of 2026-12-31, approved by the owner |
| D-051 | 2027-01-01 | P2 gets a sixth round, with L1 to L6 as its bar: three levels to choose, easy, normal and hard, easy being today's game. Ruled out: planets that only get harder, since good riders are bored on the first and weak ones stuck on the last; a game that adapts by itself, since scores could not be compared. Against it: every road has to be balanced three times, and the code is thrown away when the game is written anew, so only numbers stay | 7.13, Prototype ladder | the owner, 2026-12-31, after riding |
| D-052 | 2027-01-01 | Two more crossings, a road with trucks before the hill and a market street before the finish, and a planet of about 850 m. Changes D-029 and D-042 (one crossing); the list of best rides starts anew. Ruled out: a longer trip round the planet on one side, since both ways end at the same place. Against it: a ride takes half a minute longer, and three choices in one ride are two more signs to read | 7.13 | the owner, 2026-12-31 |
| D-053 | 2027-01-01 | The card of a crossing goes before every other card, and dares keep away from it. What still runs when it comes is called off, at no cost. Ruled out: a second card beside the first, for which a small phone has no room. Against it: a dare that was nearly done is lost | 7.13 | the owner, 2026-12-31, from a ride on which a dare hid the crossing |
| D-054 | 2027-01-01 | Every copy of the game has a button "Feedback". On GitHub it opens the form for an issue, on the PC where the game is made it writes into a file there, on the site it stays as in D-044. Changes D-044 and D-050, by which there was no button without a program. Ruled out: sending texts from GitHub to the program of the site, since the page would show an address this repository does not name. Against it: the form asks for an account, and everybody can read what is written there | 7.13 | the owner, 2027-01-01 |
| D-055 | 2027-01-01 | The aim is taught on both sides, two seconds each, with a bar; the sign of a crossing goes before a lesson; and a button on the start screen teaches once more. Changes D-045. Ruled out: trying all controls on the start screen, which somebody passed without understanding one. Against it: the lesson takes about six seconds longer, and whoever learns slowly is taught the last steps behind the first crossing | 7.13 | the owner, 2027-01-01, after riding |
| D-056 | 2027-01-01 | Where no signal reaches the phone nobody hears or sees the rider: in the whole tunnel, on the wild way without the satellite, and with empty banks. The chat is silent, falls and repairs bring nobody, a scream is only a scream, and a cheeky remark, a present or a lesson waits until the signal is back. Ruled out: calling a remark and a present off at the entrance, which takes viewers away for no mistake. Against it: a remark is answered up to ten seconds late. Not covered: the viewer who throws a bank when the stream is nearly over still does, or some rides would end in the dark | 7.13 | the owner, 2027-01-01, after riding |
| D-057 | 2027-01-01 | On hard viewers leave more slowly: 200 bored ones in about 8 seconds instead of 6. No flags, more holes and two things at once stay. Changes the numbers of D-051. Ruled out: leaving it, as the owner calls the loss too brutal. Against it: one person, two rides | 7.13 | the owner, 2027-01-01, after riding |
| D-058 | 2027-01-01 | A setting for the picture: Auto, Low, High, remembered on the device. Auto draws less during a ride and more again only between two rides. Changes D-036 and D-049, by which it came back while riding, and on a busy computer went to and fro. Ruled out: Auto alone with longer waits, which still changes while somebody looks. Against it: a picture may stay plain to the end of a ride although the computer has calmed down | 7.13 | the owner, 2027-01-01, after riding |
| D-059 | 2027-01-01 | The new version begins now, written fresh, while people try the prototype. P2 keeps its bar and its open verdict. Changes D-001 (a prototype is thrown away after its verdict) for this one. Ruled out: waiting for the first testers, since nobody knows when they ride; going on with the prototype, which knows one planet and ends differently in each browser (`REWRITE.md`). Against it: if others do not find it funny, this work is lost too | 7.14 | the owner, 2026-12-31 and 2027-01-01 |
| D-060 | 2027-01-01 | It lives in `game/` in this repository, in plain JavaScript modules without a build step, for the browser. A planet is a file with data only. The rules use their own sine, so that a ride ends the same everywhere. Ruled out: Godot now, whose engine alone is about 10 MB to load. Against it: real physics and programs for each system would be easier there | 7.14 | the owner, 2026-12-31 |
| D-061 | 2027-01-01 | The look comes from packs under CC0, turned once by a tool into one file for each planet: triangles and colours, no pictures. Where no pack fits, a better shape made in code. Changes D-018, by which such shapes were only placeholders. Ruled out: models drawn by an AI. Against it: many games use these packs, and somebody will recognise them | 7.14 | the owner, 2026-12-31 |
| D-062 | 2027-01-01 | A tour of five planets with cups and stars, later a career; invented names; one planet after the other. Ruled out: all five at once, which nobody could ride for a long time; names of real places (D-016). Against it: with one or two planets a tour looks small | 7.14 | the owner, 2026-12-31 |
| D-063 | 2027-01-01 | Words and voices come from people: the chat from a text file anybody can add to, screams and thanks from whoever plays, recorded in the game and kept on the device. Against it: somebody has to read what strangers add, and a recording can be rude | 7.14 | the owner, 2026-12-31 |
| D-064 | 2027-01-01 | With others: a friend's ride as a ghost by link, and a table of the day with drawn names, where each entry carries its ride. Ruled out: names that people type, which somebody would have to watch. Against it: the table needs a server | 7.14 | the owner, 2026-12-31 |
| D-065 | 2027-01-01 | Two fingers enlarge the start, the end and every error; during a ride they do not, and its beginning takes the page back to its normal size. Ruled out: no zoom at all, as until now, since people who see badly cannot read the small lines, and Safari ignores the ban anyway; zoom during the ride, where two thumbs lie on the glass all the time. Against it: a ride starts when the finger leaves the screen, a moment later than before | 7.13 | the session, from a report from outside; the owner approved the plan |
| D-066 | 2027-01-01 | The Korean is checked by whoever comes along: a page with both languages side by side, linked from the README. Ruled out: asking one person for the favour; taking the Korean out until somebody has read it, since most of it can probably be understood. Against it: maybe nobody ever does | 7.13 | the owner, 2027-01-01 |

## Parity verdicts (from RESEARCH)

None yet; research claims live in `RESEARCH.md` and route through its `## Bottom line`.

## Conventions

ASCII in code; no invented abbreviations; commits with Reasoning and tier; journal with code;
tests with logic; docs-sync same commit and `docs-check` before a docs commit; decisions cite
D-nnn; Makefile default target = help.

## Reversals

Dated list of decisions undone and why (the record of where an earlier phase was wrong):
`- <date>: <decision> reversed by <P<n> | owner | M<n>>; was <old>, now <new>; see journal <NNNN>`.

- 2026-12-31: D-007 reversed by owner; was a codename that is never public, now the name (D-038); see journal 0017.
- 2026-12-31: the answer to Q-1 (the road does not have to help) reversed by owner; was a lean that goes by the last pause
  and no help in bends, now D-035; see journal 0005 and POSTMORTEM 2026-12-31.
