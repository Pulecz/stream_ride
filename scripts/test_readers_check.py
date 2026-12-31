#!/usr/bin/env python
"""Plants one leak at a time into a small repository of its own: each has to be found, and the clean one has to pass."""

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

CHECK = Path(__file__).with_name("readers_check.py")
AT = "@"  # so that this file holds no mail address itself
NOREPLY, UTC = f"1+somebody{AT}users.noreply.github.com", "2026-12-28T12:00:00+0000"


class ReadersCheck(unittest.TestCase):
    def setUp(self):
        self.box = tempfile.TemporaryDirectory()
        self.addCleanup(self.box.cleanup)
        self.folder = Path(self.box.name) / "repo"
        (self.folder / "docs").mkdir(parents=True)
        self.git("init", "-q", "-b", "main")
        self.write("README.md", "A game. See docs/a.md, or game_stream_ride.\n")
        self.write("docs/a.md", "Back to ../README.md.\n")
        self.write(".gitignore", ".private-words\n")
        self.write(".private-words", "# not for readers\nQuillfeather\n")

    def git(self, *words, mail=NOREPLY, time=UTC):
        names = {f"GIT_{who}_{what}": value for who in ("AUTHOR", "COMMITTER") for what, value in (("NAME", "x"), ("EMAIL", mail), ("DATE", time))}
        subprocess.run(["git", "-C", self.folder, *words], check=True, env=os.environ | names, capture_output=True)

    def write(self, name, text):
        (self.folder / name).write_text(text, "utf-8")

    def commit(self, message="feat: a game", **how):
        self.git("add", "README.md", "docs/a.md", ".gitignore")
        self.git("commit", "-q", "-m", message, **how)

    def run_check(self):
        done = subprocess.run([sys.executable, "-B", CHECK, self.folder], capture_output=True, text=True, timeout=20)
        return done.returncode, done.stdout + done.stderr

    def test_clean(self):
        self.commit()
        self.assertEqual(self.run_check(), (0, "readers-check: ok, 3 files and 1 commits\n"))

    def test_a_public_project_only_as_a_link(self):
        name = "bench" + "_kit"  # cut, so that this file does not hold it
        self.write(".private-words", f"{name}\n")
        link = f"[{name}](https://github.com/Pulecz/{name})"
        for text, code in ((f"| {link} | benchmarks |\n", 0), (f"as in {name}\n", 1), (f"{link}, and {name}\n", 1), (link.replace(f"/{name}", "/other"), 1)):
            with self.subTest(text=text):
                self.write("docs/a.md", text)
                self.assertEqual(self.run_check()[0], code)

    def test_leaks_in_a_file(self):
        leaks = {
            f"write to somebody{AT}example.org": "a mail address",
            "cp x /home/" + "somebody/x": "a home folder",
            "cd ~/" + "play": "a home folder",
            "open 192.168." + "1.20": "a home network",
            "as in research" + "_other": "another project",
            "see the web_less" + "ons_learned": "another project",
            "see .." + "/../elsewhere/a.md": "leaves the repository",
            "ask quillfeather first": "a word of .private-words",
        }
        for text, what in leaks.items():
            with self.subTest(what=what, text=text):
                self.write("docs/a.md", f"Fine.\n{text}\n")
                code, said = self.run_check()
                self.assertEqual(code, 1, said)
                self.assertIn("docs/a.md:2", said)
                self.assertIn(what, said)
                self.assertNotIn("quillfeather", said.lower())

    def test_leaks_in_a_commit(self):
        for how, what in (
            ({"mail": f"somebody{AT}example.org"}, "not a noreply one"),
            ({"time": "2026-12-28T12:00:00+0100"}, "not in UTC"),
            ({"message": "feat: for Quillfeather"}, "a word of .private-words"),
        ):
            with self.subTest(what=what):
                self.write("README.md", what)
                self.commit(**how)
                code, said = self.run_check()
                self.assertEqual(code, 1, said)
                self.assertIn(what, said)

    def test_a_file_nobody_added_yet_counts(self):
        self.write("note.md", "Quillfeather\n")
        self.assertEqual(self.run_check()[0], 1)

    def test_the_owners_copy_needs_the_list(self):
        (self.folder / ".private-words").unlink()
        self.assertEqual(self.run_check()[0], 0)  # somebody's clone
        self.write("CLAUDE.local.md", "x")
        self.assertEqual(self.run_check()[0], 1)


if __name__ == "__main__":
    unittest.main()
