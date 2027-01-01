#!/usr/bin/env python
"""The folder for the site holds the page and its licences, no bot, no server, and says so if something else lies in it. The branch
for GitHub Pages holds the same page, and making it touches nothing else in the repository."""

import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

import for_site
import pages


class Folder(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.out = Path(folder.name) / "stream-ride"

    def names(self) -> set[str]:
        return {str(p.relative_to(self.out)) for p in self.out.rglob("*") if p.is_file()}

    def test_only_the_page_and_the_licences(self) -> None:
        for_site.build(self.out)
        for_site.build(self.out)  # again over the old one
        self.assertEqual(self.names(), set(for_site.wanted()))
        self.assertTrue({"index.html", "game.js", "LICENSE.txt", "LICENSE-CONTENT.txt", "vendor/three/LICENSE"} <= self.names())
        self.assertFalse([name for name in self.names() if name.startswith((".", "bots", "logs")) or name.endswith((".py", ".test.js", ".md"))])
        self.assertIn("LOGS = false", (self.out / "place.js").read_text("utf-8"))

    def test_the_copy_knows_what_lies_beside_it(self) -> None:
        for_site.build(self.out)
        text = (self.out / "place.js").read_text("utf-8")
        self.assertIn('WIKI = "../open-games/"', text)
        self.assertIn('FORM = ""', text)  # a program takes the text there
        self.assertEqual(re.findall(r'"(https?:[^"]*)"', text), ["https://github.com/Pulecz/stream_ride"])  # nothing else leads to a server by its name
        for_site.build(self.out, for_site.SITE | {"CODE": 'https://example.org/"x'})
        self.assertIn('CODE = "https://example.org/\\"x"', (self.out / "place.js").read_text("utf-8"))
        with self.assertRaisesRegex(SystemExit, "TYPO"):
            for_site.place({"TYPO": "x"})

    def test_every_file_it_asks_for_is_there_and_none_lies_elsewhere(self) -> None:
        for_site.build(self.out)
        for file in self.out.glob("*.*"):
            for name in re.findall(r"(?:from |import\(|src=|href=)\"([^\"]+)\"", file.read_text("utf-8")):
                if name.startswith("data:") or name == "./bots.js":  # asked for only where LOGS is true
                    continue
                self.assertTrue((self.out / name).is_file(), f"{file.name} asks for {name}")
                self.assertFalse(name.startswith("/"), f"{file.name}: {name} would leave the folder on the site")

    def test_a_stranger_in_the_folder_is_named_and_stays(self) -> None:
        for_site.build(self.out)
        (self.out / "old.js").write_text("old")
        with self.assertRaisesRegex(SystemExit, "old.js"):
            for_site.build(self.out)
        self.assertEqual((self.out / "old.js").read_text(), "old")


class Pages(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.top = Path(folder.name)
        self.repository, self.wiki = self.top / "repository", self.top / "wiki"
        for name in ("index.html", "example-stream-ride.html", "ko/index.html", "ko/example-stream-ride.html", "static/a.css"):
            (self.wiki / name).parent.mkdir(parents=True, exist_ok=True)
            (self.wiki / name).write_text(name)
        self.repository.mkdir()
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.name", "x")
        self.git("config", "user.email", "x" + "@users.noreply.github.com")
        (self.repository / "code.txt").write_text("code")
        self.git("add", "code.txt")
        self.git("commit", "-q", "-m", "code")
        (self.repository / "code.txt").write_text("half done")
        (self.repository / "staged.txt").write_text("staged")
        self.git("add", "staged.txt")

    def git(self, *words: str) -> str:
        clean = {name: value for name, value in os.environ.items() if not name.startswith("GIT_")}  # a hook of git sets them
        return subprocess.run(["git", "-C", self.repository, *words], check=True, capture_output=True, text=True, env=clean).stdout.strip()

    def made(self, name: str, wiki: Path | None) -> Path:
        out = self.top / name / "stream_ride"
        out.mkdir(parents=True)
        pages.build(out, wiki)
        return out

    def test_the_branch_and_nothing_else(self) -> None:
        before = self.git("status", "--porcelain"), self.git("rev-parse", "main")
        self.assertIn("is now", pages.commit(self.repository, self.made("one", None)))
        names = set(self.git("ls-tree", "-r", "--name-only", "gh-pages").splitlines())
        self.assertEqual(names, {".nojekyll", "index.html"} | {f"stream-ride/{name}" for name in for_site.wanted()})
        self.assertIn("already", pages.commit(self.repository, self.made("two", None)))
        self.assertEqual(self.git("rev-list", "--count", "gh-pages"), "1")
        self.assertIn("is now", pages.commit(self.repository, self.made("three", self.wiki)))
        self.assertEqual(self.git("rev-list", "--count", "gh-pages"), "2")
        self.assertIn("open-games/static/a.css", self.git("ls-tree", "-r", "--name-only", "gh-pages").splitlines())
        self.assertEqual((self.git("status", "--porcelain"), self.git("rev-parse", "main")), before)
        self.assertEqual(self.git("log", "-1", "--format=%cd", "--date=format:%z", "gh-pages"), "+0000")

    def test_what_the_page_leads_to(self) -> None:
        for wiki, address in ((None, ""), (self.wiki, "../open-games/")):
            text = (self.made(f"wiki {bool(wiki)}", wiki) / "stream-ride/place.js").read_text("utf-8")
            self.assertIn(f'const WIKI = "{address}"', text)
            self.assertIn('const SEND = ""', text)  # GitHub runs no program that takes a text
            self.assertIn('const FORM = "https://github.com/Pulecz/stream_ride/issues/new?template=fun.md"', text)  # so its button leads to a form there
            self.assertTrue((for_site.ROOT / ".github/ISSUE_TEMPLATE/fun.md").is_file())
            self.assertIn('const NEWS = "https://github.com/Pulecz/stream_ride/blob/main/CHANGELOG.md"', text)

    def test_a_folder_that_is_no_wiki(self) -> None:
        (self.wiki / "ko/index.html").rename(self.wiki / "ko/other.html")
        with self.assertRaisesRegex(SystemExit, "ko/index.html"):
            self.made("wrong", self.wiki)


if __name__ == "__main__":
    unittest.main()

