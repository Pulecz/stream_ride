# spikes/

Throwaway prototypes that turn one DESIGN risk into a measured PASS/FAIL verdict BEFORE app
code is written for it. Each spike is a self-contained directory with its own build files.

## Rules
- One spike answers one risk from the DESIGN risk register. It produces a verdict, not code.
  A spike split in two keeps its number and adds a lowercase letter to it; the checks read both.
- Two docs per spike: `RUN.md` (which risk, prerequisites, what the session runs and what the
  owner does, or the script and its report; ends by pointing at RESULTS.md) and `RESULTS.md`
  (opens with `Verdict: PASS/FAIL`, then environment,
  measurements against the stated budget, Decision, gotchas, follow-ups folded elsewhere).
- Spike code is NEVER promoted into app code. Lift patterns and numbers into DESIGN and a
  journal entry, then write app code fresh.
- Anything on the owner's real data or real devices is the owner's to run.
- A spike that finds a defect in existing code records it; it does not fix it.

Spikes measure a risk; prototypes (`prototypes/NN-slug/`, P ids) test feel. Both stay throwaway (D-001).

## Blocking spikes (must PASS before the first app code of a milestone)
None yet.

## Later spikes (each gates its feature)
S1, a bicycle with real physics: DESIGN 7.9 has its bar, TASKS T-008 is the row.

## Status
Status words: `not started`, `ready` (RUN.md written, the owner runs it, rule 4; no RESULTS.md
yet), `running` (being run, no RESULTS.md yet; docs-check notes its age), `PASS`, `FAIL` (copied
from RESULTS.md). Every other started spike has a RUN.md and, once run, a RESULTS.md with the
verdict.
| Spike | Status | Blocks | RESULTS |
|---|---|---|---|
| S1 | not started | - | - |
