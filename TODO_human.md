# TODO_human - the owner's queue

The LLM's work lives in `TASKS.md`; this file is the owner's. It holds only what the LLM
cannot do: runs against real data or real devices, root and system actions, accounts and
network the LLM must not touch, and decisions waiting on the owner. The LLM adds items
as numbered steps and prints them in chat the moment it adds them; the owner deletes an
item once it is done. Results go to the journal or DESIGN, never back into this file;
`git log` is the history.

Item shape: id `H-n` | date added | what it unblocks (`T-nnn`, `Q-n`, `O-n`, `Sn`) | one
line of what and why | numbered steps, each printed in chat as `Step N of M`: the action first,
the literal text to type or paste alone in its fenced block (a short value alone on its line,
nothing after its closing backtick; key names inline), then `you should see:` and what shows, an
earlier step it needs named; only what the owner's hands must do, never a pointer into a file or
RUN.md, literal values only (no variable
set in an earlier step or session), never a secret (a password is restated in chat, never
written here), an item to listen to or watch giving each candidate its own file and its own
play command (never one combined file with start times) | what to report back, only for what
the LLM cannot read itself. An approval
another session asks the owner for itself (a bench service's plan) is not an item.

## Run now

- **H-2** | 2026-12-28 | T-006 | Ride the second round, then let the team ride. The game and the wiki are on the site.
  1. Step 1 of 3: ride once on the PC. In the folder of this repository:
     ```
     make play
     ```
     you should see: the address `http://127.0.0.1:8460/`; open it, try the five things (the brake is `S`), ride to the end.
  2. Step 2 of 3: ride once on a real phone. In the same folder:
     ```
     make play-phone
     ```
     you should see: an address and a QR code for the phone.
  3. Step 3 of 3: open the wiki on the site, press "Play Stream Ride", then give the link to the team. Let somebody who speaks
     Korean read the start screen, one ride and the end screen.
     you should see: the game with a brake button. If it still shows four things to try, reload with Ctrl+Shift+R.
  Report back: which new event made you laugh, or that none did; whether it looks better; how many of the team tried it and
  how many rode three times (their own end screen says "Rides so far"); wrong Korean lines.

- **H-3** | 2026-12-30 | T-009 | Read what ten made-up seats say about the game, and choose. They are one language model; your
  own ride counts more, so H-2 comes first if there is time for only one.
  1. Step 1 of 2: open the page. In the folder of this repository:
     ```
     xdg-open prototypes/02-busy-stream/build/panel/panel.html
     ```
     you should see: "The panel looks at Stream Ride", then two tables, then the question about the fan on the scooter.
  2. Step 2 of 2: read "The question" and "All points in one list" near the end; the rest only where a point interests you.
     you should see: sixteen numbered points, each with its size and with what speaks against it.
  Report back: the numbers of the points that shall go into the next round, and one word about the scooter: as it is, changed,
  or gone.

## Parked

None.
