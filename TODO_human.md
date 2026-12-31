# TODO_human - the owner's queue

The LLM's work lives in `TASKS.md`; this file is the owner's. It holds only what the LLM
cannot do: runs against real data or real devices, root and system actions, accounts and
network the LLM must not touch, and decisions waiting on the owner. The LLM adds items
as numbered steps and prints them in chat the moment it adds them; the owner deletes an
item once it is done. Results go to the journal or DESIGN, never back into this file;
`git log` is the history.

Item shape: `- **H-n** (date added, unblocks T-nnn) what and why in one line`, what it unblocks
being a `T-nnn`, `Q-n`, `O-n` or `Sn`; below it numbered steps, each printed in chat as `Step N
of M`: the action first, the literal text to type or paste alone in its fenced block (a short
value alone on its line, nothing after its closing backtick; key names inline), then `you should
see:` and what shows, an earlier step it needs named; only what the owner's hands must do, never
a pointer into a file or RUN.md, literal values only (no variable set in an earlier step or
session), never a secret (a password is restated in chat, never written here), an item to listen
to or watch giving each candidate its own file and its own play command (never one combined file
with start times) | what to report back, only for what the LLM cannot read itself. An approval
another session asks the owner for itself (a bench service's plan) is not an item.

## Run now

- **H-2** (2026-12-28, unblocks T-006) Ride the fourth round, put it onto the site, then watch somebody who has never played.
  1. Step 1 of 4: ride twice on the PC. In the folder of this repository:
     ```
     make play
     ```
     you should see: the address `http://127.0.0.1:8460/`; open it. The end screen says "Today's road, first try". Ride left at
     the crossing once and right once. After a fall wind the tape with A and D, and the mouse pushed to the edge.
  2. Step 2 of 4: ride once on a real phone. In the same folder:
     ```
     make play-phone
     ```
     you should see: an address and a QR code for the phone. The same road as on the PC. Then put the Pixel 8a onto the cable,
     unlocked, and say so to the session: it has not measured yet how fast the crossing is there (T-023).
  3. Step 3 of 4: put the new version onto the site. The folder is `prototypes/02-busy-stream/build/stream-ride`; the two
     commands with the paths of your computer are in the last message of the session and in `CLAUDE.local.md`.
     you should see: on the site, after Ctrl+Shift+R, an end screen with "Same road again", four small buttons and three links.
     Press "How it was made": the wiki opens. If it does not, the wiki is not beside the game yet.
  4. Step 4 of 4: let somebody ride who has never played, look over their shoulder and say nothing. Then give the link to the
     team.
     you should see: they get past 100 metres without asking you.
  Report back: whether that person got past 100 metres, and where they got stuck; whether you or they laughed, and at what;
  which way people take at the crossing; whether anybody rode the same road twice; wrong Korean lines.

## Parked

None.
