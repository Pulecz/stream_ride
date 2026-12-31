#!/usr/bin/env python
"""Refuses what readers of this repository shall not find in it (DESIGN D-031).

    readers_check.py [FOLDER]

Looks through every file git knows or would add, and through every commit: mail addresses, home folders, addresses of
a home network, names of other projects, paths that leave the repository. `.private-words` (one word a line, never in
git) adds words that cannot even be named here. A commit has to carry a noreply address and the time zone +0000."""

import re
import subprocess
import sys
from pathlib import Path

NOT_OURS = re.compile(r"(^|/)vendor/|^LICENSE|^docs/rules\.md$|^standard\.(mk|toml)$|^release\.mk$|^scripts/(check-standard|commit-msg)\.sh$")
SHAPES = {
    "a mail address": re.compile(r"[\w.+-]+@(?!users\.noreply\.github\.com\b|anthropic\.com\b)[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b"),
    "a home folder": re.compile(r"/home/\w+|~/\w+"),
    "an address in a home network": re.compile(r"\b(?:192\.168|10\.\d+)\.\d+\.\d+\b"),
    "the name of another project": re.compile(r"\b(?:research|learn|game)_(?!stream_ride\b)[a-z]\w*|\b\w+_lessons?_learned\b"),
}
# Projects that are public themselves. Only the whole link may name them, as in the README's last table; so two are cut here.
PUBLIC = re.compile(r"\[(llm_slop_rules|llm_lessons" + r"_learned|fuguhiki|bench" + r"_kit)\]\(https://github\.com/Pulecz/\1\)")
UPWARDS = re.compile(r"(?:\.\./)+[\w.-]*")
MAILS = re.compile(r"^(?:\d+\+)?[\w-]+@users\.noreply\.github\.com$")


def git(folder: Path, *words: str) -> str:
    return subprocess.run(["git", "-C", str(folder), *words], check=True, capture_output=True, text=True).stdout


def private_words(folder: Path) -> re.Pattern | None:
    file = folder / ".private-words"
    if not file.exists():
        if (folder / "CLAUDE.local.md").exists():
            raise SystemExit("readers-check: this is the owner's copy, and .private-words is missing")
        return None
    words = [word.strip() for word in file.read_text("utf-8").splitlines() if word.strip() and not word.startswith("#")]
    if not words:
        raise SystemExit("readers-check: .private-words is empty")
    return re.compile(r"(?<![a-z0-9])(?:" + "|".join(map(re.escape, words)) + r")(?![a-z0-9])", re.IGNORECASE)


def in_text(text: str, where: str, words: re.Pattern | None) -> list[str]:
    """What is wrong in a text. A private word is not printed, since the output may be pasted somewhere."""
    found = []
    for number, line in enumerate(text.splitlines(), 1):
        line = PUBLIC.sub("", line)
        found += [f"{where}:{number}: {what}: {hit[0]}" for what, shape in SHAPES.items() if (hit := shape.search(line))]
        if words and words.search(line):
            found.append(f"{where}:{number}: a word of .private-words")
    return found


def in_files(folder: Path, words: re.Pattern | None) -> tuple[list[str], int]:
    found, count = [], 0
    for name in git(folder, "ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0"):
        if not name or NOT_OURS.search(name) or name.endswith("_handoff.md") or not (folder / name).is_file():
            continue
        count += 1
        found += in_text(name, f"{name} (its name)", words)
        try:
            text = (folder / name).read_text("utf-8")
        except UnicodeDecodeError:
            continue  # a picture
        found += in_text(text, name, words)
        for number, line in enumerate(text.splitlines(), 1):
            for hit in UPWARDS.finditer(line):
                if not (folder / name).parent.joinpath(hit[0]).resolve().is_relative_to(folder.resolve()):
                    found.append(f"{name}:{number}: a path that leaves the repository: {hit[0]}")
    return found, count


def in_commits(folder: Path, words: re.Pattern | None) -> tuple[list[str], int]:
    if not git(folder, "for-each-ref", "--count=1"):
        return [], 0
    found, commits = [], git(folder, "log", "--all", "--format=%h%x00%ae%x00%ce%x00%ai%x00%ci%x00%B%x01").split("\x01")
    commits = [commit.strip("\n") for commit in commits if commit.strip("\n")]
    for commit in commits:
        name, author, committer, *times, message = commit.split("\0")
        found += [f"commit {name}: the address is not a noreply one" for mail in {author, committer} if not MAILS.match(mail)]
        found += [f"commit {name}: its time is not in UTC" for time in set(times) if not time.endswith("+0000")]
        found += in_text(message, f"commit {name}", words)
    return found, len(commits)


def main() -> int:
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1])
    words = private_words(folder)
    (files, looked), (commits, read) = in_files(folder, words), in_commits(folder, words)
    for line in files + commits:
        print(f"readers-check: {line}")
    if files or commits:
        print(f"readers-check: FAILED, {len(files) + len(commits)} places")
        return 1
    print(f"readers-check: ok, {looked} files and {read} commits{'' if words else '; no .private-words here, so only the shapes'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
