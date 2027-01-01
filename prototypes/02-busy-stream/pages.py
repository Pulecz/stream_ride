#!/usr/bin/env python
"""Puts the game onto the branch that GitHub Pages shows, with the wiki beside it when its folder is named.

    pages.py [FOLDER OF THE WIKI]

The branch gets one commit more, and only when something changed. The working tree, the index and the branch you are on stay as
they are, and nothing is pushed. Without the wiki the page has no link to it."""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import for_site

BRANCH = "gh-pages"
BUILD = for_site.HERE / "build"
BESIDE = {"CODE": for_site.CODE, "LICENCE": "LICENSE.txt", "NEWS": f"{for_site.CODE}/blob/main/CHANGELOG.md", "FORM": f"{for_site.CODE}/issues/new?template=fun.md"}
# The game lies one folder deeper than the address people type, since the wiki looks for it beside itself.
DOOR = """<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="refresh" content="0; url=stream-ride/">
<link rel="icon" href="data:,">
<title>Stream Ride</title>
<p><a href="stream-ride/">Stream Ride</a></p>
</html>
"""


def build(out: Path, wiki: Path | None) -> None:
    """The whole site in an empty folder."""
    beside = BESIDE
    if wiki:
        for page in ("index.html", "example-stream-ride.html", "ko/index.html", "ko/example-stream-ride.html"):
            if not (wiki / page).is_file():
                raise SystemExit(f"{wiki} is not the built wiki: it has no {page}")
        shutil.copytree(wiki, out / "open-games")
        beside = beside | {"WIKI": for_site.SITE["WIKI"]}
    for_site.build(out / "stream-ride", beside)
    (out / "index.html").write_text(DOOR, "utf-8")
    (out / ".nojekyll").touch()  # GitHub gives out the files as they are


def commit(repository: Path, folder: Path) -> str:
    """Makes the folder the newest state of the branch, with an index of its own. Says what happened."""
    with tempfile.TemporaryDirectory(prefix="pages-index", dir=folder.parent) as place:
        words = {**os.environ, "GIT_INDEX_FILE": str(Path(place) / "index"), "TZ": "UTC"}

        def git(*command: str, check: bool = True) -> str:
            done = subprocess.run(["git", "-C", str(repository), *command], env=words, capture_output=True, text=True)
            if check and done.returncode:
                raise SystemExit(f"git {command[0]}: {done.stderr.strip()}")
            return done.stdout.strip()

        git(f"--work-tree={folder}", "add", "--all", "--force", str(folder))
        tree = git("write-tree")
        old = git("rev-parse", "--quiet", "--verify", f"refs/heads/{BRANCH}", check=False)
        if old and git("rev-parse", f"{old}^{{tree}}") == tree:
            return f"{BRANCH} holds this already"
        message = f"build(pages): the game as of {git('rev-parse', '--short', 'HEAD')}\n\nMade by `make pages`, from files that are committed on main and the built wiki."
        new = git("commit-tree", tree, *(("-p", old) if old else ()), "-m", message)
        git("update-ref", f"refs/heads/{BRANCH}", new, old or "0" * 40)
        return f"{BRANCH} is now {new[:7]}, {len(git('ls-tree', '-r', '--name-only', new).splitlines())} files"


def unsaved() -> str:
    """Files of the game that differ from the last commit: the branch would show what nobody can read on main."""
    return subprocess.run(["git", "-C", str(for_site.HERE), "status", "--porcelain", "--", "."], check=True, capture_output=True, text=True).stdout


def main() -> int:
    wiki = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None
    if changed := unsaved():
        raise SystemExit(f"commit these first, so that everybody can read what the page runs:\n{changed}")
    BUILD.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="pages", dir=BUILD) as top:
        out = Path(top) / "stream_ride"
        out.mkdir()
        build(out, wiki)
        print(commit(for_site.ROOT, out))
    if not wiki:
        print("Without the wiki. With it: make pages WIKI=the folder it was built into")
    print(f"Nothing is pushed. To show it: git push origin {BRANCH}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
