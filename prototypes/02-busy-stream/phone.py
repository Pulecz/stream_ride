#!/usr/bin/env python
# /// script
# requires-python = ">=3.14"
# dependencies = ["websockets==15.0.1"]
# ///
"""How smooth the game is on a real phone (C8), measured over the USB cable. About a minute.

    phone.py [--serial NAME] [--seconds 8] [--levels 0 4 6] [--try "CSS"] [--pictures FOLDER] [--scenes dry rain]

The phone is unlocked, allows USB debugging, and has a browser made from Chromium. The game is served by this PC and reached
through the cable, so nothing goes over the network. A bot rides; for every scene the same stretch of road is ridden again,
and the time between two pictures is written down. Only the tab with the game is touched, no other tab is looked at or named.
--try adds a rule to the page and measures each scene without and with it."""

import argparse
import asyncio
import base64
import itertools
import json
import re
import subprocess
import sys
import tempfile
import threading
import urllib.request
from pathlib import Path

import serve
import websockets

# What each scene does to a ride that has no events of its own; it is called ten times a second.
SCENES = {
    "dry": "r.wet = 0",
    "rain": "r.act ??= { what: 'rain', at: 0 }; if (r.act.at > 5) r.act.at = 0.5",
    "rain, no drops": "r.act = null; r.wet = 3",
    "fireworks": "r.wet = 0; g.world.hear(r, { type: 'got' })",
    "crossing": "r.wet = 0; r.dish = 1; if (r.s < 537 || r.s > 592) { Object.assign(r, { s: 542, x: R.second(542), fork: 1, way: 2, took: 2, turns: 1, asked: true }); r.things.push({ kind: 'yeti', s: 564, x: R.second(564) - R.HEDGE - 2.6, high: 0, fresh: 1, seen: 0, passed: false }); }",
    "trucks": "r.wet = 0; if (r.s < 200 || r.s > 262) Object.assign(r, { s: 206, x: R.pathOf(206), fork: 0, way: 2, took: 2, turns: 1, asked: true })",
    "market": "r.wet = 0; if (r.s < 720 || r.s > 775) Object.assign(r, { s: 724, x: R.second(724), fork: 2, way: 2, took: 2, turns: 1, asked: true })",
}
BEGIN = """(async () => {
  await document.documentElement.requestFullscreen(); await screen.orientation.lock("landscape").catch(() => {});
  globalThis.awake = await navigator.wakeLock.request("screen").catch(() => null);
})()"""
MEASURE = """(async () => {
  const R = await import("./rules.js"), g = streamRide, r = g.ride, times = []; Object.assign(r, { act: null, acts: [], crash: null, s: 110, v: 5, lean: 0, leanTo: 0, wet: 0, cracks: 0, belly: null, nextCheek: 1e9 });
  const keep = setInterval(() => { Object.assign(r, { viewers: 300, battery: 2.5, safe: 9, act: r.act?.what === "rain" ? r.act : null }); SCENE; }, 100);
  await new Promise((done) => setTimeout(done, 1500)); // the first frames of a scene build what it needs
  let last = 0, drawn = -1; const until = performance.now() + SECONDS * 1000;
  await new Promise((done) => { const tick = (now) => { if (g.log.frames !== drawn) { if (last) times.push(now - last); last = now; drawn = g.log.frames; } if (now < until) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
  clearInterval(keep); times.sort((a, b) => a - b); const at = (part) => Math.round(times[Math.floor(part * (times.length - 1))] * 10) / 10;
  return { frames: times.length, middle: at(0.5), p95: at(0.95), worst: at(1), slow: Math.round(1000 * times.filter((t) => t > 20).length / times.length) / 10, state: g.state, size: [innerWidth, innerHeight, devicePixelRatio], level: g.quality.level, drawn: g.drawn.calls };
})()"""


def adb(serial: str, *words: str) -> str:
    done = subprocess.run(["adb", "-s", serial, *words], capture_output=True, text=True, timeout=30)
    if done.returncode:
        sys.exit(f"adb {words[0]}: {done.stderr.strip() or done.stdout.strip()}")
    return done.stdout.strip()


def warmth(serial: str) -> str:
    """Degrees, and whether Android already slows the phone down for them."""
    told = adb(serial, "shell", "dumpsys thermalservice")
    skin = re.search(r"mValue=([\d.]+), mType=3,", told)
    slowed = re.search(r"Thermal Status: (\d)", told)
    return f"{float(skin[1]):.1f} degrees" * bool(skin) + (", slowed down" if slowed and slowed[1] != "0" else ", not slowed down")


def one_phone() -> str:
    lines = [line.split() for line in subprocess.run(["adb", "devices"], capture_output=True, text=True, check=True).stdout.splitlines()[1:] if line.strip()]
    ready = [name for name, state, *_ in lines if state == "device"]
    if len(ready) != 1:
        sys.exit(f"{len(ready)} devices are ready. Say which one: --serial NAME (adb devices lists them)")
    return ready[0]


class Tab:
    """One tab of the browser on the phone, over its debugging socket."""

    def __init__(self, line: websockets.ClientConnection) -> None:
        self.line, self.count = line, 0

    async def ask(self, code: str, gesture: bool = False) -> object:
        self.count += 1
        await self.line.send(json.dumps({"id": self.count, "method": "Runtime.evaluate", "params": {"expression": code, "awaitPromise": True, "returnByValue": True, "userGesture": gesture}}))
        while (answer := json.loads(await self.line.recv())).get("id") != self.count:
            pass
        if "error" in answer or "exceptionDetails" in answer["result"]:
            sys.exit(f"the page says: {json.dumps(answer)[:600]}")
        return answer["result"]["result"].get("value")

    async def picture(self) -> bytes:
        self.count += 1
        await self.line.send(json.dumps({"id": self.count, "method": "Page.captureScreenshot"}))
        while (answer := json.loads(await self.line.recv())).get("id") != self.count:
            pass
        return base64.b64decode(answer["result"]["data"])

    async def until(self, code: str, seconds: float = 20) -> None:
        async with asyncio.timeout(seconds):
            while not await self.ask(code):
                await asyncio.sleep(0.1)


async def measure(given: argparse.Namespace, game: int, port: int) -> None:
    here = f"http://localhost:{game}/"
    async with asyncio.timeout(20):
        while True:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=10) as answer:
                mine = [tab for tab in json.load(answer) if tab.get("url", "").startswith(here) and "webSocketDebuggerUrl" in tab]
            if mine:
                break
            await asyncio.sleep(0.3)
    async with websockets.connect(mine[0]["webSocketDebuggerUrl"], max_size=2**24, origin=None) as line:
        tab = Tab(line)
        await tab.until("globalThis.streamRide?.state === 'ride'")
        await tab.ask(BEGIN, gesture=True)
        await tab.until("innerWidth > innerHeight")
        for level, name in itertools.product(given.levels or [None], given.scenes or SCENES):
            if level is not None:
                await tab.ask(f"streamRide.drawAt({level})")
            for rule in ["", *([given.rule] if given.rule else [])]:
                await tab.ask(f"document.getElementById('tried')?.remove(); document.head.insertAdjacentHTML('beforeend', '<style id=tried>' + {json.dumps(rule)} + '</style>')")
                seen = await tab.ask(MEASURE.replace("SCENE", SCENES[name]).replace("SECONDS", str(given.seconds)))
                print(f"{name + (' + rule' if rule else ''):24} level {seen['level']}: {seen['slow']:5} % over 20 ms, middle {seen['middle']} ms, p95 {seen['p95']}, worst {seen['worst']}; {seen['frames']} frames, {seen['drawn']} calls, {seen['size']}", flush=True)
                if given.pictures:
                    given.pictures.mkdir(parents=True, exist_ok=True)
                    (given.pictures / f"{name.replace(', ', '-').replace(' ', '-')}{'-rule' if rule else ''}.png").write_bytes(await tab.picture())
                if seen["state"] != "ride":
                    sys.exit(f"{name}: the ride was over ({seen['state']}), so this is no number")
        await tab.ask("document.exitFullscreen().catch(() => {})")
    print(f"the phone's skin: {warmth(given.serial)}")


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("--serial", help="which phone, if there is more than one")
    ask.add_argument("--seconds", type=float, default=8)
    ask.add_argument("--levels", type=int, nargs="+", default=[], choices=range(7), help="how much is left out, 0 nothing to 6 (drawAt in game.js); without it the game decides, as for a player")
    ask.add_argument("--try", dest="rule", help="a CSS rule: each scene is measured without and with it")
    ask.add_argument("--pictures", type=Path, help="a folder for one picture of each scene")
    ask.add_argument("--browser", default="", help="the package of the browser, if the phone has more than one")
    ask.add_argument("--scenes", nargs="+", choices=list(SCENES), help=f"default: all of {', '.join(SCENES)}")
    given = ask.parse_args()
    serial = given.serial = given.serial or one_phone()
    with tempfile.TemporaryDirectory() as logs:
        server = serve.Server("127.0.0.1", 0, Path(logs))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        port = int(adb(serial, "forward", "tcp:0", "localabstract:chrome_devtools_remote"))
        adb(serial, "reverse", f"tcp:{server.port}", f"tcp:{server.port}")
        try:
            link = f"http://localhost:{server.port}/?bot=both&seed=7{'' if given.levels else '&watch'}"
            adb(serial, "shell", f"am start --user {adb(serial, 'shell', 'am get-current-user')} -a android.intent.action.VIEW -d '{link}'" + (f" -p {given.browser}" if given.browser else ""))
            asyncio.run(measure(given, server.port, port))
        finally:
            adb(serial, "forward", "--remove", f"tcp:{port}")
            adb(serial, "reverse", "--remove", f"tcp:{server.port}")
            server.shutdown()


if __name__ == "__main__":
    main()
