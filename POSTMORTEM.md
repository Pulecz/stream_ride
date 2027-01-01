# POSTMORTEM template - Stream Ride

Fill a copy of this when a direction goes bad enough to revert, rewrite, or re-open a DESIGN
decision. It turns a failure into a DESIGN update, using the journal's assumptions ledgers
(`docs/journal/*`). One filled postmortem per incident: append under a dated heading here, or
`docs/postmortem/YYYY-MM-DD-slug.md`.

Two sizes (llm_vibecoding_standard rule 28). A full entry, below, per direction that went bad.
A short entry per failure that reached a person or did damage (the owner hit it, or it cost
data, a process, a device or the owner's time), written in the commit that fixes it. Normal
work gets neither: a test that fails before the work is called done, a typo, a rerun.

---

## <YYYY-MM-DD> - <short title> (short)
- What failed: <what happened, in one line>
- Caught by: <who hit it: the owner, a check; their words when they gave some>
- Cause: <the underlying cause, one line>
- Fix: <commit hash and what it changed>
- Lesson: <what prevents it next time, one line>

---

## <YYYY-MM-DD> - <short title>

### Trigger / symptom
What went wrong and how it showed up (the observable problem).

### Timeline
The relevant journal entries, prototypes, commits and tags, in order: what was built, when the
problem entered, when it surfaced. (Pull from `JOURNAL.md`.)

### Root cause
The actual underlying cause, not the symptom.

### Which assumptions broke
The specific **Assumed / Would break if** lines from the journal ledgers that turned out wrong.
Also name the prototype verdict (`P<n>`) that should have caught it, or say that no prototype
tested it. This is the heart of the postmortem.

### Blast radius / recovery
- Last known-good tag to revert or branch from: `vX.Y.Z`.
- What to keep vs discard.

### DESIGN updates
The DESIGN.md sections to change so this cannot recur, with the new decision; a line in
`## Reversals` and the superseded or new D-nnn rows; the DESIGN open questions entry (Q-n)
reopened or added.

### Lessons
Short, concrete takeaways, including any prototype that should have run first.

---

## 2026-12-28 - a test that never ended (short)
- What failed: a run of the rules tests looped for 36 minutes at full load behind `timeout 40`, and the session closed without
  noticing.
- Caught by: the owner, by the load of the PC.
- Cause: node catches the signal of a plain `timeout` and never gets to act on it while a test loops.
- Fix: `make test` of P2 ends with `timeout -k` after 120 seconds; tried on a test that never ends.
- Lesson: a limit is `timeout -k`, and a session looks for its own programs before it closes.

---

## 2026-12-31 - the bicycle went aside although left and right took turns

### Trigger / symptom
The owner, after riding on a phone and on the PC: they push left and right in turn, and the bicycle keeps going too far to one
side. The first player who did not make the game had ridden this version as well.

### Timeline
- 2026-12-28, P1: a push within 0.3 s of the last one does nothing. The owner's first ride: 191 of 526 pushes were ignored.
- 2026-12-28, P2 (D-020, `a84d515`): every push does something. Its lean goes by the square of the time since the last push.
  **Here the fault came in.** C1 tested it with a bot that hammers at random times, and passed.
- 2026-12-28 and 30: two more rounds, 300 rides of each bot before every commit, all of them in an even rhythm.
- 2026-12-30: the owner's ride on the PC, 599 pushes. The log had it: in stretches of perfect alternation one side was up to
  79 percent of a push stronger than the other. Nobody looked.
- 2026-12-31: the owner says it. A gallop of 0.12 and 0.28 s goes 4.5 m aside in 5 s and falls in 14 of 20 tries.

### Root cause
Two feet that share one clock. The time since the last push is short for one foot and long for the other whenever a rhythm
limps, and squaring makes a small limp a large one. A second fault hid the first: in curves the bicycle was drawn along the
road while it slid straight on, so what one saw never told where one was going.

### Which assumptions broke
Journal 0000: "bots ride like people". They pushed evenly, off by at most 15 percent, and that number stood in the bar of P1
(A5) without a reason. P1 settled Q-1, "the pedals steer well enough", on one ride by the person who had the idea. C1 of P2
should have caught it: it asked whether each push does something, and not whether left and right together do nothing.

### Blast radius / recovery
- No tag. Three rounds were balanced on it: every score, 1.4 falls a ride, the bends themselves.
- Kept: every push does something. Gone: the square of the last pause as the measure for a change of sides.

### DESIGN updates
7.1 and D-035; Q-1 gets a note; `## Reversals`. G10 in the README of P2 with a bot that gallops.

### Lessons
- A repair for one complaint gets a test for what it could break, not only for the complaint.
- A rhythm made by a program is no rhythm made by a hand. The logs of real rides were there; read them for patterns, not only
  for counts.
- What is drawn has to be where the rules say it is going. Otherwise the player learns the wrong thing and blames the hands.

---

## 2026-12-31 - the start screen that taught nobody (short)
- What failed: the first player who did not make the game got past the start screen and did not know what to do.
- Caught by: watching them; no log and no test could have said it.
- Cause: the screen asked for each control to be touched once, and took that for understanding. C6 checked that it fits on
  every device, and never whether it explains anything.
- Fix: D-045, journal 0006: one press starts, and the first 100 metres teach.
- Lesson: a gate that can be passed by pressing everything is no lesson. The first outsider belongs before the third round.

---

## 2026-12-31 - rain in the tunnel, and a hot phone (short)
- What failed: on a phone the game got slow after some minutes, and it seemed to be the rain. The rain also fell inside the
  tunnel, with drops that pointed everywhere.
- Caught by: the owner, on their phone.
- Cause: 120 pictures a second heat a phone until Android slows it down; no test had run on a real phone in three rounds, and
  the rain had only been looked at on open road.
- Fix: this commit (D-036): 60 pictures a second on phones, the small picture every second time, shadows go first; no rain
  under a roof, drops point where they fall, no blur over the lens. Hot, 0.8 to 2.3 percent of the pictures are still late
  (bar: 1).
- Lesson: speed on a phone is measured after minutes and with its temperature: `make phone-speed`.

---

## 2026-12-31 - noodles that switched the game off (short)
- What failed: for 240 metres nothing happened to whoever had eaten before the tunnel, and the yeti never came. The owner lost
  three rides there; two were ridden left to see it.
- Caught by: the owner, who said that the game is too hard. The reason stood in the logs: no event after 269 m.
- Cause: a toilet that had no room kept its place at the head of the line. Before the crossing was built this was 90 metres
  long and nobody missed anything; the crossing made it 240 and put the best thing of the game inside. The suite saw the hut
  stuck once, in the browser, and the answer was to test it at another place.
- Fix: this commit, journal 0013, K3.
- Lesson: a test that has to be moved to pass has found something. Ask what a player meets there before moving it.

---

## 2026-12-31 - a game balanced for a player who does not exist

### Trigger / symptom
The owner rides the fourth round three times on one road and never arrives: 454, 582 and 424 metres. The bots had said 290 of
300, and the bar was called passed.

### Timeline
- 2026-12-28, P1: the first bot that films. It sees late, but it aims without a mistake. Its share of rides that arrive becomes
  the bar, and stays it for four rounds (C, E3, F2, G3).
- 2026-12-30: the owner's first ride of P2 ends the same way, dead at 372 metres with nobody watching. It is read for its speed.
- 2026-12-31: G3 even asks for a dangerous road that the best bot loses in every fifth ride. **Here it got too hard for
  people.**
- 2026-12-31: the owner says it. The logs say 4.4 to 5.1 viewers a second, the bot on that road 9.6.

### Root cause
A bar that measures with the wrong ruler. "Can be won" was tested, by somebody who plays nearly without mistakes, and it was
read as "people win it".

### Which assumptions broke
Again "bots ride like people", the same line as in the entry about the steering. There it was the rhythm, here it is the
hand that holds the phone. The lesson from that day, to read the logs of real rides for patterns, was written down and not
used for the next bar.

### Blast radius / recovery
- No tag, and nobody but the owner has met the fourth round.
- Kept: the best bot, as proof that the game can be won. New: `hand`, made after the logs, for every bar on how hard it is.

### DESIGN updates
7.12, D-046, G3 changed.

### Lessons
- How hard a game is, is measured with a bot that fails where people fail. First fit it to real rides, then balance.
- Every ride of a person goes through the bar the day it is there: how far, how many a second, what they never filmed.
- Whoever writes a lesson into this file looks at the next bar with it.

---

## 2027-01-01 - a prototype that knows only one planet (short)
- What failed: nothing that a player sees. The prototype cannot become the game: its one planet is written into the rules, and a
  ride ends with other numbers in another browser, so no friend's ride can be shown as a ghost.
- Caught by: the plan for five planets and a ghost by link, after the owner had chosen both.
- Cause: it was made to answer one question, whether pedalling and filming at once is funny, and grew for six rounds.
- Fix: a new version in `game/`, written fresh (D-059, `REWRITE.md`); the prototype stays online until the new one is better.
- Lesson: what every later feature stands on comes first, here planets as data and the same ride everywhere. And the first thing
  built is one small ride, since a whole planet before anybody rides it would repeat the mistake of building without playing.

## 2026-12-31 - tests that took the whole PC (short)
- What failed: the tests slowed down everything else on the PC. The rules ran on 14 processors, and `make check` opened every
  browser at once, until it reached the limit of 12 GB for one session and the system ended four of the test's own browsers.
- Caught by: the owner, who saw 21 threads of Node. No test had failed. That they need over 12 GB stood in the notes, as a fact
  and not as a fault.
- Cause: the tests should finish sooner, and only their time had a limit, never the processors and the memory. They also ran
  after a change that did not touch the game.
- Fix: this commit: four processors, three browsers, the lowest priority. The rules take 144 s instead of 65 and 0.4 GB, the
  browsers 192 s instead of 53 and 2 GB. No test was left out.
- Lesson: a test has three budgets, time, memory and processors, and all three are measured whenever one is made faster.
