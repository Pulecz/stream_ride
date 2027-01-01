#!/usr/bin/env python
# /// script
# requires-python = ">=3.14"
# dependencies = ["playwright==1.63.0", "selenium==4.55.0"]
# ///
"""Pictures of the game for people to look at. A bot rides, the ride is held still, Chromium takes the picture.

    pictures.py card     docs/pictures/card.jpg, for a small card on the site that leads to the game, and crossing.jpg, for the README
    pictures.py rides    build/panel/: whole rides of every bot in the speed of a person, with pictures of what happened,
                         the chat, and the numbers, for people who judge the game without playing it; about 3 minutes

check.py asks whether the page is right; this only takes pictures, and fails when one is not what was ordered."""

import asyncio
import contextlib
import json
import os
import struct
import sys
import tempfile
import threading
from pathlib import Path

import check
import serve
from playwright.async_api import async_playwright

PICTURES = check.HERE.parents[1] / "docs" / "pictures"
CARD = (1280, 720)
MOST = 150_000  # bytes of the card
WINDOW = (864, 486)  # smaller than the card and drawn finer, so that the chat is still seen as chat on a card 230 wide; lower than 481 it would be the layout of a phone
MOMENT = {"seed": 16, "metres": 75, "steps": 60}  # of eight tries the one with no rails and nothing under the chat but sky and trees
CROSSING = {"seed": 2, "metres": 60, "steps": 420}  # the yeti in full height, in the phone too, and both roads
HIDE = "(ids) => { for (const id of ids) document.getElementById(id).style.visibility = \"hidden\"; }"
# Sheep have been on the road for so many steps: then they are behind the rider and in the phone, and the ride stands still.
FLOCK = """(steps) => { const r = streamRide.ride, a = r.act; if (r.crash) throw new Error("fell"); if (a?.what !== "sheep") return false;
  if (globalThis.since === undefined) { if (!a.flock.some((o) => Math.abs(o.x - r.x) < 2)) return false; globalThis.since = r.steps; }
  if (r.steps < globalThis.since + steps) return false; streamRide.hold = true; return true; }"""
# On the dangerous way, short before the rocks begin; and then the yeti has been there for so many steps.
FORK = """async () => { const R = await import("./rules.js"), r = streamRide.ride; Object.assign(r, { act: null, acts: [], rest: 0, viewers: 420, battery: 2.6, rescued: 1, crash: null, lean: 0, leanTo: 0, v: 5, belly: null, wet: 0, cracks: 0, rider: null, s: R.FORKS[1].parted.from - 6, fork: 1, way: 2, asked: true }); r.x = R.second(r.s) - 0.3;
  for (const o of r.things) if (o.kind === "hole" && o.s < R.FORKS[1].parted.from + 24) o.passed = o.gone = true; }"""
YETI = """(steps) => { const r = streamRide.ride, a = r.act; if (r.crash) throw new Error("fell"); if (a?.what !== "yeti" || a.at * 120 < steps || r.inPicture !== "yeti") return false; streamRide.hold = true; return true; }"""

BOTS = ("both", "calm", "wild", "loud", "phone", "road")
SEEDS = {"pc": 7, "phone": 21}  # one seed is one ride, whatever it is drawn on: two seeds show more
# Writes down every line of the chat and, once a second, how it stands.
WATCH = """() => { const kept = globalThis.kept = { chat: [], each: [] }; let ride = null;
  const next = () => { requestAnimationFrame(next); const g = globalThis.streamRide; if (!g || g.state !== "ride") return; const r = g.ride;
    if (ride !== r) { ride = r; new MutationObserver((all) => { for (const { addedNodes } of all) for (const item of addedNodes) kept.chat.push([Math.round(streamRide.ride.steps / 120), item.lastChild.textContent.trim()]); }).observe(document.getElementById("chat"), { childList: true }); }
    const at = Math.floor(r.steps / 120); if (kept.each.length <= at) kept.each.push([at, Math.round(r.s), Math.round(r.viewers), r.act?.what ?? "", r.inPicture ?? "", Math.round(10 * r.v) / 10]); }; next(); }"""
# The next moment worth a picture: an event in full swing, a fall, the end. The ride stands still until the picture is taken.
MOMENTS = "(taken) => { const g = streamRide, r = g.ride, a = r.act; if (g.state === \"end\") return \"end\"; const swing = { %s }; let what = r.crash ? (r.crash.at > 0.9 ? `fall-${r.falls.length}` : \"\") : a && (swing[a.what] ? swing[a.what](a, r) : a.at > 1.2) ? a.what : \"\"; if (!what || taken.includes(what)) return false; g.hold = true; return what; }" % ", ".join(f"{name}: (a, r) => {when}" for name, when in check.NEWS.items())


@contextlib.asynccontextmanager
async def chromium(logs: Path):
    """The game on a server of its own, and a browser that looks at it."""
    server = serve.Server("127.0.0.1", 0, logs)
    thread = threading.Thread(target=server.serve_forever, args=(0.05,))
    thread.start()
    try:
        with tempfile.TemporaryDirectory(prefix="ride") as folder:
            async with async_playwright() as play:
                browser = await play.chromium.launch(executable_path="/usr/bin/chromium", args=check.DRAWS, env=os.environ | {"TMPDIR": folder})
                yield check.Chromium(browser, f"http://127.0.0.1:{server.port}/")
                await browser.close()
    finally:
        server.shutdown()
        thread.join()
        server.server_close()


def size_of(jpeg: bytes) -> tuple[int, int]:
    """Width and height as the file itself says them."""
    at = 2
    while jpeg[at] == 0xFF:
        kind, length = jpeg[at + 1], struct.unpack(">H", jpeg[at + 2 : at + 4])[0]
        if kind in (0xC0, 0xC1, 0xC2):
            high, wide = struct.unpack(">HH", jpeg[at + 5 : at + 9])
            return wide, high
        at += 2 + length
    raise SystemExit("that is no JPEG")


async def card(each: check.Chromium, out: Path, window: tuple[int, int] = WINDOW, *, seed: int, metres: int, steps: int, what: str = "sheep") -> None:
    """metres: where the sheep or the yeti are called up. Until then the ride is an ordinary one."""
    page = await each.page("card", *window, f"?bot={'both' if what == 'sheep' else 'danger'}&seed={seed}", scale=CARD[0] / window[0])
    await page.evaluate(HIDE, ["pedals", "brake", "voice", "bubble"])
    await page.wait_for_function("(m) => { if (streamRide.ride.crash) throw new Error('fell'); return streamRide.ride.s > m; }", arg=metres, timeout=60_000)  # so far the chat has filled by itself
    if what == "sheep":
        await page.evaluate(check.CALL, "sheep")
    else:
        await page.evaluate(FORK)
    await page.wait_for_function(FLOCK if what == "sheep" else YETI, arg=steps)
    await page.evaluate(check.FRAMES)
    seen = await page.evaluate("""() => ({ live: document.getElementById("live").textContent, chat: document.querySelectorAll("#chat li").length, act: document.getElementById("act").hidden ? "" : document.getElementById("ask").textContent,
      cracks: document.querySelectorAll("#cracks .on").length, inPicture: streamRide.ride.inPicture })""")
    check.must(seen["live"] == "LIVE" and seen["chat"] >= 3 and seen["act"].startswith({"sheep": "Sheep!", "yeti": "What is behind"}[what]) and seen["cracks"] == 0 and seen["inPicture"] == what, f"card: not what was ordered {seen}")
    for quality in range(92, 60, -4):
        jpeg = await page.screenshot(type="jpeg", quality=quality)
        if len(jpeg) < MOST:
            break
    check.must(size_of(jpeg) == CARD and len(jpeg) < MOST, f"card: {size_of(jpeg)}, {len(jpeg)} bytes")
    out.write_bytes(jpeg)
    print(f"  {out.name}: {size_of(jpeg)}, {len(jpeg)} bytes, quality {quality}, {seen}", flush=True)
    await page.context.close()


async def ride(each: check.Chromium, out: Path, bot: str, device: str) -> dict:
    """One ride from the first push to the end screen."""
    width, height, thumbs, _ = check.DEVICES[device]
    page = await each.page(f"{bot} {device}", width, height, f"?bot={bot}&seed={SEEDS[device]}", thumbs, before=WATCH)
    taken: list[str] = []
    while not taken or taken[-1] != "end":
        what = await (await page.wait_for_function(MOMENTS, arg=taken, timeout=240_000)).json_value()
        await page.evaluate(check.FRAMES)
        await page.screenshot(path=out / f"{device}-{bot}-{what}.jpg", type="jpeg", quality=82)
        await page.evaluate("() => { streamRide.hold = false; }")
        taken.append(what)
    kept = await page.evaluate("() => kept")
    await page.context.close()
    return {"bot": bot, "on": device, "seed": SEEDS[device], "pictures": taken, **kept}


async def rides(out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)

    async def some(device: str, bots: tuple[str, ...]) -> list[dict]:  # a browser of its own for three rides, since one draws all its pages one after the other
        with tempfile.TemporaryDirectory(prefix="logs") as logs:
            async with chromium(Path(logs)) as each:
                done = await asyncio.gather(*(ride(each, out, bot, device) for bot in bots))
            told = {log["device"].removeprefix("bot "): log for log in (json.loads(file.read_text("utf-8")) for file in Path(logs).glob("*.json"))}
        return [one | {key: told[one["bot"]][key] for key in ("over", "seconds", "metres", "length", "most", "viewers", "score", "falls", "filmed", "earned", "happened")} for one in done]

    done = await asyncio.gather(*(some(device, bots) for device in SEEDS for bots in (BOTS[:3], BOTS[3:])))
    all_of_them = [one for part in done for one in part]
    (out / "rides.json").write_text(json.dumps(all_of_them, indent=1), "utf-8")
    for one in all_of_them:
        print(f"  {one['on']:5} {one['bot']:5} {one['over']:8} {one['metres']} m, {one['seconds']} s, best {one['most']}, at the end {one['viewers']}, falls {[fall['cause'] for fall in one['falls']]}, {len(one['chat'])} lines of chat", flush=True)


async def main(parts: list[str]) -> None:
    if parts == ["card"]:
        with tempfile.TemporaryDirectory(prefix="logs") as logs:
            async with chromium(Path(logs)) as each:
                await asyncio.gather(card(each, PICTURES / "card.jpg", **MOMENT), card(each, PICTURES / "crossing.jpg", **CROSSING, what="yeti"))
    elif parts == ["rides"]:
        await rides(check.BUILD / "panel")
    else:
        sys.exit(__doc__)
    sys.exit(1 if check.found else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
