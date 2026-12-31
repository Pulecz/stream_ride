# 0017 - The door opens

- **Date:** 2026-12-31
- **Commits:** `4ed4b8b`
- **Tier:** 2
- **IDs:** P2, C8, K6, R6 to R9, Q-5, T-004, T-021
- **Decisions:** D-038, D-050
- **Done when:** README, CONTRIBUTING and SECURITY speak to strangers, and a search for patents and for the name is written down
- **Tag:** none

## What + why
The owner rode the fifth round, got round at the first try and put it onto the site. That was the condition for the next step:
the repository is meant for everybody (D-038). So its texts now speak to somebody who was not invited and knows nobody here.

**What a stranger needs first** is a warning and a way in. The first lines of the README say that no human wrote the code line
by line. Then comes a link that starts the game without installing anything. GitHub can show a page from a branch, and `make
pages` fills that branch with the game and, when its folder is named, the wiki about making such games (D-050).

**What had been searched, and what not.** Before a game is shown to everybody somebody should have looked whether its two ideas
belong to someone. Seven searches on 2026-12-31, four about patents and three about games and the name; the pages of seven
patents were then read at Google Patents. R6 to R9 in `RESEARCH.md` say what was found: numbers, holders, whether the page calls
them alive, and what the claims are about. **No conclusion is drawn from it**, since that is a lawyer's work. The registers of
trade marks and the patent offices' own searches were not used.

**The name** was only a codename until now (D-007). The owner keeps it, so Q-5 is answered.

**The ride.** One, on a computer: 653 metres in 158 seconds, two falls, at best 795 viewers, 1222 points, no new stream. 2.8
percent of the frames were late. The game drew less, saw that this gained nothing and gave everything back, once, as D-049 says.

**The door is open** since 2026-12-31: the repository can be read and cloned without a login, and the game opens at
https://pulecz.github.io/stream_ride/. Two rides there went once round the planet, one with keys and one with thumbs, both by
the rider of the tests. Nothing was asked of another server. The wiki is not beside the game yet.

## Concepts explained
- **A branch that is a website.** The branch `gh-pages` shares nothing with the code: its files are the finished page. Git can
  make a commit without touching the files you work on. It needs an index, the list of what the next commit holds, and `make
  pages` uses one of its own for that.
- **A door that leads on.** The wiki looks for the game in a folder beside itself. So the short address cannot be the game; it
  is a page of ten lines that sends the browser one folder deeper.

## Key files walked
- `prototypes/02-busy-stream/pages.py` - `build()` puts the site together, `commit()` puts it onto the branch.
- `prototypes/02-busy-stream/for_site.py` - `SITE`, what lies beside the game on a site; the code is now among it.
- `.release-check` - what the scan before a release may accept, each with its reason.

## Assumptions + risks (the postmortem ledger)
- **Assumed:** one good ride means that it is no longer too hard. **Would break if:** the next people get stuck again; nobody
  but the owner has ridden this round. **DESIGN bet:** D-046.
- **Assumed:** a search engine finds the patents that matter. **Would break if:** one uses other words. **DESIGN bet:** none.
- **Not taken back:** whatever is public once has been copied (D-031).

## How to verify
`make test`, then `make check`. `make pages` prints the new commit and pushes nothing; `git show --stat gh-pages` lists the
files.
