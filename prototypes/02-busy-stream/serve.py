#!/usr/bin/env python
"""Shows this prototype to a browser and writes down how each ride went. Nothing else.

    python serve.py            this PC only
    python serve.py --phone    the home network too, with a QR code for the phone

It gives out the files in FILES and takes two kinds of message into logs/: the log of a ride, and what somebody writes into "Feedback".
"""

import argparse
import ipaddress
import json
import shutil
import socket
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
KINDS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8"}
FILES = {
    f"/{name}": HERE / name
    for name in (
        "index.html", "style.css", "game.js", "look.js", "figures.js", "world.js", "rules.js", "hands.js", "chat.js", "cards.js", "sound.js", "album.js", "pace.js", "gait.js", "device.js",
        "scores.js", "feedback.js", "words.js", "words.ko.js", "place.js", "trouble.js", "bots.js",
        "vendor/three/three.module.js", "vendor/three/three.core.js",
    )
}  # fmt: skip
FILES["/"] = FILES["/index.html"]
# Here a ride is written down, and so is a text; the file itself is for a site.
INSTEAD = {"/place.js": (HERE / "place.js").read_bytes().replace(b"LOGS = false", b"LOGS = true").replace(b'SEND = ""', b'SEND = "send/"').replace(b'PAGE = ""', b'PAGE = "here"')}
BIGGEST = 128 * 1024  # bytes in the log of one ride; a long ride has about 30 KB
MOST = 500  # logs in the folder
LETTER, LETTERS = 1000, 1024 * 1024  # letters of one text; bytes of the file that holds them all
RULES = "default-src 'self'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"


class Refused(Exception):
    """An answer that is not a file: the status and one sentence."""


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 20
    server: "Server"

    def do_GET(self) -> None:
        self.answer(self.proof if self.path == "/send/proof" else self.file)

    do_HEAD = do_GET

    def do_POST(self) -> None:
        self.answer(self.letter if self.path == "/send/feedback" else self.ride)

    def answer(self, act) -> None:
        try:
            if self.headers.get("Host") not in self.server.names:  # another name for this address is somebody else's page
                raise Refused(421, "This server does not know that name.")
            status, kind, body = act()
        except Refused as error:
            status, kind, body = error.args[0], "text/plain; charset=utf-8", error.args[1].encode()
            self.close_connection = True  # a refused message may still be on the wire
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Content-Security-Policy", RULES)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")
        if self.close_connection:
            self.send_header("Connection", "close")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def file(self) -> tuple[int, str, bytes]:
        path = FILES.get(self.path.partition("?")[0])  # a list, so no path can lead out of the folder
        if path is None:
            raise Refused(404, "There is no such file here.")
        return 200, KINDS[path.suffix], INSTEAD.get(self.path.partition("?")[0]) or path.read_bytes()

    def proof(self) -> tuple[int, str, bytes]:
        """The page asks first what it has to calculate, as on the site (D-044). Here it is nothing."""
        return 200, "application/json", b'{"hour": 0, "bits": 0}'

    def ride(self) -> tuple[int, str, bytes]:
        if self.path != "/log":
            raise Refused(404, "Only /log and /send/feedback take a message.")
        log = self.told("application/json")
        if not isinstance(log.get("ride"), int):
            raise Refused(400, "That is not the log of a ride.")
        self.server.keep(log)
        return 200, "text/plain; charset=utf-8", b"written\n"

    def letter(self) -> tuple[int, str, bytes]:
        told = self.told("text/plain")
        text, page = told.get("text"), told.get("page")
        if not isinstance(text, str) or not isinstance(page, str) or not 0 < len(text.strip()) <= LETTER or len(page) > 200:
            raise Refused(400, "That is not a text.")
        self.server.keep_letter(text.strip(), page)
        return 200, "application/json", b'{"sent": 1}'

    def told(self, kind: str) -> dict:
        """What a page of this server sends, and nobody else."""
        site, origin = self.headers.get("Sec-Fetch-Site"), self.headers.get("Origin")
        if site not in (None, "same-origin") or (origin and origin.removeprefix("http://") not in self.server.names):
            raise Refused(403, "Another site may not write here.")
        if self.headers.get_content_type() != kind:
            raise Refused(415, f"This has to be {kind}.")
        try:
            size = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise Refused(411, "The length is missing.") from None
        if not 0 < size <= BIGGEST:
            raise Refused(413, "That is too big.")
        try:
            told = json.loads(self.rfile.read(size))
        except (ValueError, RecursionError):
            raise Refused(400, "That is not JSON.") from None
        if not isinstance(told, dict):
            raise Refused(400, "That is not an object.")
        return told

    def log_message(self, format: str, *args: object) -> None:  # one line per ride is enough, see keep()
        pass


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address: str, port: int, logs: Path) -> None:
        super().__init__((address, port), Handler)
        self.logs, self.lock = logs, threading.Lock()
        self.port = self.server_address[1]
        self.names = {f"{address}:{self.port}"} | ({f"localhost:{self.port}"} if address == "127.0.0.1" else set())

    def keep(self, log: dict) -> None:
        with self.lock:
            self.logs.mkdir(exist_ok=True)
            count = sum(1 for _ in self.logs.glob("*.json"))
            if count >= MOST:
                raise Refused(507, f"There are {MOST} logs in {self.logs.name}/ already.")
            name = f"{time.strftime('%Y%m%d-%H%M%S')}-{count + 1:03}.json"
            with (self.logs / name).open("x", encoding="utf-8") as file:
                json.dump(log, file)
        told = {key: log.get(key) for key in ("ride", "device", "over", "seconds", "most")}
        print("ride", json.dumps(told, ensure_ascii=True)[:300], flush=True)

    def keep_letter(self, text: str, page: str) -> None:
        """One file for all texts, to be read by a person: when, from which road, and the text, with nothing in it that moves a cursor."""
        clean = ["".join(c if c.isprintable() else " " for c in line) for line in (page, *text.splitlines())]
        with self.lock:
            self.logs.mkdir(exist_ok=True)
            file = self.logs / "feedback.txt"
            if file.exists() and file.stat().st_size >= LETTERS:
                raise Refused(507, f"{file.name} is full.")
            with file.open("a", encoding="utf-8") as letters:
                letters.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')}  {clean[0]}\n" + "".join(f"  {line}\n" for line in clean[1:]) + "\n")
        print(f"feedback, {len(text)} letters, in {file}", flush=True)


def home_address() -> str:
    """The address of this PC in the home network. Nothing is sent: a UDP socket only picks its way."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            probe.connect(("192.0.2.1", 9))
        except OSError:
            sys.exit("This PC is in no network. Give the address yourself: --address 192.168.x.y")
        return probe.getsockname()[0]


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("--phone", action="store_true", help="answer in the home network and print a QR code")
    ask.add_argument("--address", help="this PC's address in the home network, if the guess is wrong")
    ask.add_argument("--port", type=int, help="default 8460, for the phone 8461, 0 picks a free one")
    ask.add_argument("--logs", type=Path, default=HERE / "logs", help="where the rides are written")
    given = ask.parse_args()
    address = (given.address or home_address()) if given.phone else "127.0.0.1"
    if given.phone and not ipaddress.ip_address(address).is_private:
        sys.exit(f"{address} is not an address of a home network. Nothing is shown to the internet from here.")
    port = given.port if given.port is not None else (8461 if given.phone else 8460)
    try:
        server = Server(address, port, given.logs)
    except OSError as error:
        sys.exit(f"Port {port} on {address} cannot be used ({error.strerror}). Another one: make play PORT=8470")
    link = f"http://{address}:{server.port}/"
    print(f"Stream Ride is at {link}\nCtrl-C ends it. The rides are written into {given.logs}", flush=True)
    if given.phone:
        if shutil.which("qrencode"):
            subprocess.run(["qrencode", "-t", "ANSIUTF8", "-m", "2", link], check=True)
        print("Phone: be in the same WiFi, scan the code, hold the phone sideways.\nIf the page does not load on Android: allow the browser \"Nearby devices\" in the settings of the phone.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nEnded.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

