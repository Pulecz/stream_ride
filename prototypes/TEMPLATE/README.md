# P<n> - <slug>

**Throwaway.** Not the game. Exists to answer one question the docs cannot.

Tests: R<n>, R<n>. Settles: Q-n. Track: feel | sim. Engine: <Godot 4.7 | Python | Bevy>.
Ladder row: DESIGN.md `## Prototype ladder`.

## Question

> TODO(prototyping): exactly one question, answerable yes/no or with a number.

## Kill criteria (written before building, not renegotiated)

TODO(prototyping): what result means FAIL, decided now. Feel track: the sentence the human
must be able to say after playing, and what it looks like when they cannot. Sim track: table
`Check | Target | Measured | Verdict`, Measured and Verdict filled later.

| Check | Target | Measured | Verdict |
|---|---|---|---|

## Run

```bash
make proto-run P=<nn-slug>      # play it          (inside the dir: make run)
make proto-check P=<nn-slug>    # headless PASS/FAIL (inside the dir: make headless-check)
make proto-test P=<nn-slug>     # unit tests        (inside the dir: make test)
```

Controls: <keys>.

## What to judge

- <the first thing the human should notice>
- <the second>
- <the third>

## Status

Headless check: <PASS | FAIL> (<date>). Ratchet (one line per assertion added after a
human-found regression): none yet.

## Fix history

One paragraph per play-test: what the human said, what was changed, what the headless check
now asserts because of it.

## Results

Sim track: the filled table from Kill criteria plus the command that produced it. Feel track:
the human's answers to What to judge, verbatim where possible.

## Verdict

Verdict: _(fill in after playing)_

(Becomes `Verdict: PASS | FAIL | KILLED - <one sentence>. Feeds: Q-n, D-nnn, journal <NNNN>`.)

## Fallback plan (pre-written)

What to try if the build itself misbehaves (joint jitter, unstable physics feature) so the
question still gets answered. Note here if it was used.
