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

- **H-4** (2026-12-31, unblocks T-021) Show the repository to everybody. What somebody has cloned cannot be taken back.
  1. Step 1 of 6: push. It goes to your own server first and to GitHub at once.
     ```
     git push origin main
     ```
     you should see: two answers that end in `main -> main`.
  2. Step 2 of 6: open the repository on GitHub, and let its page lead to the game.
     ```
     gh repo edit Pulecz/stream_ride --visibility public --accept-visibility-change-consequences --homepage https://pulecz.github.io/stream_ride/
     ```
     you should see: `Edited repository Pulecz/stream_ride`.
  3. Step 3 of 6: switch the private reports on that SECURITY.md promises.
     ```
     gh api -X PUT repos/Pulecz/stream_ride/private-vulnerability-reporting
     ```
     you should see: nothing. Without your login https://github.com/Pulecz/stream_ride/security/advisories/new
     asks for a login and does not say 404.
  4. Step 4 of 6: make the page and push it. The game comes first, without the wiki; once the wiki is ready for everybody, the
     same line with `WIKI=` and the folder it was built into puts it beside the game.
     ```
     make pages && git push origin gh-pages
     ```
     you should see: `gh-pages is now` with a number, then two answers that end in `gh-pages -> gh-pages`.
  5. Step 5 of 6: switch the page on.
     ```
     gh api -X POST repos/Pulecz/stream_ride/pages -f "source[branch]=gh-pages" -f "source[path]=/"
     ```
     you should see: a text with `"html_url":"https://pulecz.github.io/stream_ride/"`, or that the page is
     there already. A minute or two later the game opens.
  6. Step 6 of 6: `make site`, then the upload onto your site as last time. The end screen then has a link to the code.
     you should see: on the site, after Ctrl+Shift+R and a ride, a link to the code that opens without a login.
  Report back: whether the game opens at the address of step 5 on a phone too.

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
