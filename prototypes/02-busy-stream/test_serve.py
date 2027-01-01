#!/usr/bin/env python
"""The server gives out its files, takes logs, and refuses the rest. Loopback only, a port the system picks."""

import http.client
import json
import tempfile
import threading
import unittest
from pathlib import Path

import serve


class Served(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.logs = Path(folder.name) / "logs"
        self.server = serve.Server("127.0.0.1", 0, self.logs)
        thread = threading.Thread(target=self.server.serve_forever, args=(0.02,))
        thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(self.server.shutdown)
        self.name = f"127.0.0.1:{self.server.port}"

    def ask(self, way: str, path: str, body: bytes | None = None, **headers: str) -> tuple[int, bytes, dict]:
        line = http.client.HTTPConnection(*self.server.server_address, timeout=10)
        self.addCleanup(line.close)
        line.request(way, path, body, {"Host": self.name} | {key.replace("_", "-"): value for key, value in headers.items()})
        answer = line.getresponse()
        return answer.status, answer.read(), dict(answer.getheaders())

    def write(self, body: bytes = b'{"ride": 1}', **headers: str) -> int:
        return self.ask("POST", "/log", body, **({"Content_Type": "application/json"} | headers))[0]

    def test_every_file_of_the_page(self) -> None:
        for path, file in serve.FILES.items():
            status, body, headers = self.ask("GET", path)
            self.assertEqual((status, body), (200, serve.INSTEAD.get(path) or file.read_bytes()), path)
            self.assertIn("default-src 'self'", headers["Content-Security-Policy"])
        self.assertEqual(self.ask("GET", "/?seed=3&bot=both")[0], 200)

    def test_the_page_asks_only_for_files_that_are_given_out(self) -> None:
        import re

        for file in set(serve.FILES.values()):
            if "vendor" in file.parts or file.suffix == ".css":
                continue
            for name in re.findall(r"(?:from |import\(|src=|href=)\"([^\"]+)\"", file.read_text("utf-8")):
                if not name.startswith("data:"):
                    self.assertIn("/" + name.removeprefix("./"), serve.FILES, f"{file.name} asks for {name}")

    def test_here_a_ride_is_written_down_and_in_the_file_for_a_site_it_is_not(self) -> None:
        self.assertIn(b"LOGS = true", self.ask("GET", "/place.js")[1])
        self.assertIn("LOGS = false", serve.FILES["/place.js"].read_text("utf-8"))

    def test_no_way_out_of_the_folder(self) -> None:
        for path in ("/serve.py", "/logs/", "/../../CLAUDE.md", "/%2e%2e/%2e%2e/CLAUDE.md", "//etc/passwd", "/README.md", "/vendor/", "http://x/"):
            self.assertEqual(self.ask("GET", path)[0], 404, path)

    def test_only_its_own_names(self) -> None:
        self.assertEqual(self.ask("GET", "/", Host=f"localhost:{self.server.port}")[0], 200)
        for name in ("evil.example", f"evil.example:{self.server.port}", "127.0.0.1", ""):
            self.assertEqual(self.ask("GET", "/", Host=name)[0], 421, name)
            self.assertEqual(self.write(Host=name), 421, name)
        self.assertFalse(self.logs.exists())

    def test_a_ride_is_written_as_it_came(self) -> None:
        log = {"ride": 2, "device": "touch", "falls": []}
        self.assertEqual(self.write(json.dumps(log).encode(), Origin=f"http://{self.name}", Sec_Fetch_Site="same-origin"), 200)
        self.assertEqual([json.loads(file.read_text()) for file in self.logs.iterdir()], [log])

    def test_what_is_no_ride_is_refused(self) -> None:
        self.assertEqual(self.write(Sec_Fetch_Site="cross-site"), 403)
        self.assertEqual(self.write(Sec_Fetch_Site="same-site"), 403)
        self.assertEqual(self.write(Origin="http://evil.example"), 403)
        self.assertEqual(self.write(Origin="null"), 403)
        self.assertEqual(self.write(Content_Type="text/plain"), 415)
        self.assertEqual(self.write(b"x" * (serve.BIGGEST + 1)), 413)
        for body in (b"{", b"[1]", b"{}", b'{"ride": "1"}', b"[" * 90000, b"\xff\xfe"):
            self.assertEqual(self.write(body), 400, body[:12])
        self.assertEqual(self.ask("POST", "/index.html", b"{}")[0], 404)
        self.assertFalse(self.logs.exists())

    def send(self, text: object, page: object = "here?seed=7", **headers: str) -> tuple[int, bytes]:
        body = json.dumps({"text": text, "page": page, "website": ""}).encode()
        return self.ask("POST", "/send/feedback", body, **({"Content_Type": "text/plain;charset=UTF-8"} | headers))[:2]

    def test_a_text_lands_in_a_file_once(self) -> None:
        place = self.ask("GET", "/place.js")[1]
        self.assertIn(b'SEND = "send/"', place)
        self.assertIn(b'PAGE = "here"', place)
        self.assertEqual(json.loads(self.ask("GET", "/send/proof")[1]), {"hour": 0, "bits": 0})
        self.assertEqual(self.send("The goat is\ntoo fast. \u5c71\x1b[2J", Origin=f"http://{self.name}", Sec_Fetch_Site="same-origin"), (200, b'{"sent": 1}'))
        self.assertEqual(self.send("Second.")[0], 200)
        when, *lines = (self.logs / "feedback.txt").read_text("utf-8").splitlines()
        self.assertRegex(when, r"^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d  here\?seed=7$")
        self.assertEqual(lines[:3], ["  The goat is", "  too fast. \u5c71 [2J", ""])
        self.assertEqual(lines[4:], ["  Second.", ""])

    def test_what_is_no_text_is_refused(self) -> None:
        self.assertEqual(self.send("x", Sec_Fetch_Site="cross-site")[0], 403)
        self.assertEqual(self.send("x", Origin="http://evil.example")[0], 403)
        self.assertEqual(self.send("x", Content_Type="application/json")[0], 415)
        for text, page in (("", "here"), ("  \n", "here"), ("x" * (serve.LETTER + 1), "here"), (7, "here"), ("x", None), ("x", "y" * 201)):
            self.assertEqual(self.send(text, page)[0], 400, (str(text)[:5], page))
        self.assertFalse(self.logs.exists())
        self.logs.mkdir()
        (self.logs / "feedback.txt").write_bytes(b"x" * serve.LETTERS)
        self.assertEqual(self.send("one more")[0], 507)

    def test_the_folder_does_not_grow_for_ever(self) -> None:
        self.logs.mkdir()
        for i in range(serve.MOST):
            (self.logs / f"{i}.json").touch()
        self.assertEqual(self.write(), 507)


if __name__ == "__main__":
    unittest.main()

