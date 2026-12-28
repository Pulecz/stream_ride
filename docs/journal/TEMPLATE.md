# NNNN - <short title>

- **Date:** YYYY-MM-DD
- **Commits:** `<hash>` (one or more; the work this entry describes; `this commit` for the one it ships in)
- **Tier:** 2 | 3 (spike Sn)
- **IDs:** R<n> P<n> Q-n M<n> (every id this chunk touched; `-` if none)
- **Decisions:** D-nnn, D-mmm (what this implements or changes)
- **Done when:** <the line agreed before the work started>
- **Disk:** <before -> after, the tool> (only when this change adds a run that leaves files)
- **Tag:** vX.Y.Z (only if this entry comes with a milestone tag; else `none`)

> Plain English for an LLM in a later session and for a reader who does not know the engine.
> Explain the WHY and the engine idioms used; do NOT restate the diff. If an entry has no
> idioms worth teaching, write "no idiom section: <why>" instead of the section.

## What + why
One or two paragraphs: what changed and why (the problem, the research claim, prototype
verdict or D-nnn behind it).

## Concepts explained
The engine or language idioms this change used, in non-expert terms, two or three sentences
each. Godot examples: scene tree and nodes, signals, `_physics_process` vs `_process`,
RigidBody vs CharacterBody, headless mode, GUT tests. Python examples: seeded PRNG, fixed
timestep, hashing state, pytest fixtures. Only the ones actually used.

## Key files walked
- `path/to/file` - what it does + the one function that matters here.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** <treated as true>. **Would break if:** <what invalidates it>.
  **DESIGN bet:** D-nnn.

## How to verify
Concrete commands and what to look for; what the owner checks by playing. Real-device steps
are the owner's to run.

## Open questions (optional)
Add them to the DESIGN open questions ledger as Q-n, not only here.

## Standard feedback (optional; the standard pulls it with `make feedback`)
- Helped: rule <n>, <one line: what it caught or saved>.
- Hurt: rule <n>, <one line: what it cost or blocked>.
- Never applied: rule <n>, <why it did not come up here>.

## Review fold-in (only for external-review entries)
Source: <who / which tool>, <date>. Transcript deleted after this entry.
- **Taken:** <point>. Reason. D-nnn added or superseded / task id.
- **Not taken:** <point>. Reason.
