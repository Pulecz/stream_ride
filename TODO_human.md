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

- **H-2** (2026-12-28, unblocks T-006, T-023) The fifth round with other people, and on the Pixel.
  1. Step 1 of 2: let somebody ride who has never played, look over their shoulder and say nothing. Then give the link to the
     team.
     you should see: they get past 100 metres without asking you.
  2. Step 2 of 2: put the Pixel 8a onto the cable, unlocked, and say so to the session. It has not measured the last two rounds
     there.
     you should see: the phone rides by itself for a few minutes.
  Report back: where the person of step 1 got stuck, whether anybody laughed and at what, and whether it is too easy now.

## Parked

None.
