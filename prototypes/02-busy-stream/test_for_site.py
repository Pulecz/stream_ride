#!/usr/bin/env python
"""The folder for the site holds the page and its licences, no bot, no server, and says so if something else lies in it."""

import re
import tempfile
import unittest
from pathlib import Path

import for_site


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
        self.assertIn('CODE = ""', text)  # until everybody may read the repository
        self.assertNotIn("http", text)  # nothing leads to a server by its name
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


if __name__ == "__main__":
    unittest.main()

