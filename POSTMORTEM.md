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
