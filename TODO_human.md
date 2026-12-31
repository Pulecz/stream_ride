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

- **H-2** (2026-12-28, unblocks T-006) Ride the fifth round: is it still too hard? Then put it onto the site.
  1. Step 1 of 4: ride three times on the PC. In the folder of this repository:
     ```
     make play
     ```
     you should see: the address `http://127.0.0.1:8460/`; open it, or press Ctrl+Shift+R when it is open already. At 100, 235,
     366 and 512 metres two green flags go up beside the road. When the stream dies, press Space: it goes on at the last flag.
  2. Step 2 of 4: ride once on a real phone. In the same folder:
     ```
     make play-phone
     ```
     you should see: an address and a QR code for the phone. After the end, the large yellow button starts at the last flag.
     Then put the Pixel 8a onto the cable, unlocked, and say so to the session: it has not measured the last two rounds there
     (T-023).
  3. Step 3 of 4: put the new version onto the site. The folder is `prototypes/02-busy-stream/build/stream-ride`; the two
     commands with the paths of your computer are in the last message of the session and in `CLAUDE.local.md`.
     you should see: on the site, after Ctrl+Shift+R, an end screen with "New stream from 100 m" when you die behind the first
     flag.
  4. Step 4 of 4: let somebody ride who has never played, look over their shoulder and say nothing. Then give the link to the
     team.
     you should see: they get past 100 metres without asking you.
  Report back: whether you got round in one of the three rides, with how many new streams, and whether it is still too hard or
  too easy now; whether dying still matters to you; where the person of step 4 got stuck; whether anybody laughed, and at what.

## Parked

None.
