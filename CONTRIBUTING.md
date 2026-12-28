# Contributing to Stream Ride

The game was vibecoded: pulec had it written by an LLM. pulec and the models are the whole team, so an answer may take a while.

## Issues
- On GitHub. One thing per issue. What made you laugh and what bored you is worth as much as a bug.
- For a bug: what you did, what happened, on which device and in which browser.
- **Name no real streamer, no viewer and no place where somebody lives.** The game is about a made-up one.
- Real chat lines, drawings, sounds and Korean sentences are very welcome. Say that they are your own and that they may be used
  under CC BY-SA 4.0.

## Better words
What players read is in two files, `prototypes/02-busy-stream/words.js` (English) and `words.ko.js` (Korean). The chat is in
`chat.js`. Change a line there and send it, or write it into an issue.

## Code
1. `make test` passes, and new rules come with a test. `make check` plays whole rides in Chromium and Firefox.
2. The rules in `rules.js` know nothing of the page, the clock or `Math.random`.
3. The page loads nothing from another server and has no script inside the HTML.
4. Say when a model wrote it, and which one.
5. Your work is under the licences in `README.md`.

A coding agent reads `AGENTS.md` first.
