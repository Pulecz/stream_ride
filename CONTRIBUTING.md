# Contributing to Stream Ride

The game was vibecoded: pulec had it written by an LLM (see the first lines of the README). pulec and the models are the whole
team, so an answer may take weeks, and a pull request may be closed without a review. Replies are pulec's own words.

## Issues
- [On GitHub](https://github.com/Pulecz/stream_ride/issues), in English or Korean. One thing per issue. What made you laugh and
  what bored you is worth as much as a bug.
- For a bug: what you did, what happened, on which device and in which browser.
- **Name no real streamer, no viewer and no place where somebody lives.** The game is about a made-up one.
- Written with an LLM? Say so, and check that it is true before you send it.
- A way to harm somebody through the game: read `SECURITY.md` first, it asks for a private report.

## Words, drawings, sounds
Everything that players read, see and hear shall be made by people in the end (D-018 in `DESIGN.md`). Real chat lines, drawings,
sounds and Korean sentences are the most welcome thing you can send. Say that they are your own and that they may be used under
CC BY-SA 4.0.

**Do you speak Korean?** [docs/korean.md](docs/korean.md) shows every sentence beside the English. Write into an issue
which one is wrong or stiff, and how you would say it.

What players read is in two files, `prototypes/02-busy-stream/words.js` (English) and `words.ko.js` (Korean). The chat is in
`chat.js`. Change a line there and send it, or write it into an issue.

## Code
Every pull request is first looked over by a check that runs nothing, before a session reads it or anybody starts it. It is
merged when it has all of these:

1. `make test` passes, and new rules come with a test. `make check` plays whole rides in Chromium and Firefox. After a
   change of words: `make -C prototypes/02-busy-stream korean`.
2. The rules in `rules.js` know nothing of the page, the clock or `Math.random`.
3. The page loads nothing from another server and has no script inside the HTML.
4. It says what you tried by hand, and in which browser. A claim about speed carries numbers from before and after.
5. It is your own work or names its source, and it is under the licences in `README.md`. Each commit is signed off
   (`git commit -s`).
6. It says when a model wrote it, and which one.

A coding agent reads `AGENTS.md` first.

## Carrying it on in a fork
The licence lets you. `CLAUDE.md`, `DESIGN.md` and the journals tell your agent why every part is the way it is. Put your own
name into the first lines of the README, and keep the warning there.
