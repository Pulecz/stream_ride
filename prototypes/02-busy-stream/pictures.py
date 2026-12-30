#!/usr/bin/env python
# /// script
# requires-python = ">=3.14"
# dependencies = ["playwright==1.63.0", "selenium==4.55.0"]
# ///
"""Pictures of the game for people to look at. A bot rides, the ride is held still, Chromium takes the picture.

    pictures.py card     docs/pictures/card.jpg, for a small card on the site that leads to the game

check.py asks whether the page is right; this only takes pictures, and fails when one is not what was ordered."""

import asyncio
import contextlib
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
MOMENT = {"seed": 21, "metres": 75, "steps": 60}  # of twelve tries the one with the rider on the road and nothing under the chat but sky and a tree
HIDE = "(ids) => { for (const id of ids) document.getElementById(id).style.visibility = \"hidden\"; }"
# Sheep have been on the road for so many steps: then they are behind the rider and in the phone, and the ride stands still.
FLOCK = """(steps) => { const r = streamRide.ride, a = r.act; if (r.crash) throw new Error("fell"); if (a?.what !== "sheep") return false;
  if (globalThis.since === undefined) { if (!a.flock.some((o) => Math.abs(o.x - r.x) < 2)) return false; globalThis.since = r.steps; }
  if (r.steps < globalThis.since + steps) return false; streamRide.hold = true; return true; }"""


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


async def card(each: check.Chromium, out: Path, window: tuple[int, int] = WINDOW, *, seed: int, metres: int, steps: int) -> None:
    """metres: where the sheep are called up. Until then the ride is an ordinary one."""
    page = await each.page("card", *window, f"?bot=both&seed={seed}", scale=CARD[0] / window[0])
    await page.evaluate(HIDE, ["pedals", "brake", "voice", "bubble"])
    await page.wait_for_function("(m) => { if (streamRide.ride.crash) throw new Error('fell'); return streamRide.ride.s > m; }", arg=metres, timeout=60_000)  # so far the chat has filled by itself
    await page.evaluate(check.CALL, "sheep")
    await page.wait_for_function(FLOCK, arg=steps)
    await page.evaluate(check.FRAMES)
    seen = await page.evaluate("""() => ({ live: document.getElementById("live").textContent, chat: document.querySelectorAll("#chat li").length, act: document.getElementById("act").hidden ? "" : document.getElementById("ask").textContent,
      cracks: document.querySelectorAll("#cracks .on").length, inPicture: streamRide.ride.inPicture })""")
    check.must(seen["live"] == "LIVE" and seen["chat"] >= 3 and seen["act"].startswith("Sheep!") and seen["cracks"] == 0 and seen["inPicture"] == "sheep", f"card: not what was ordered {seen}")
    for quality in range(92, 60, -4):
        jpeg = await page.screenshot(type="jpeg", quality=quality)
        if len(jpeg) < MOST:
            break
    check.must(size_of(jpeg) == CARD and len(jpeg) < MOST, f"card: {size_of(jpeg)}, {len(jpeg)} bytes")
    out.write_bytes(jpeg)
    print(f"  {out.name}: {size_of(jpeg)}, {len(jpeg)} bytes, quality {quality}, {seen}", flush=True)
    await page.context.close()


async def main(parts: list[str]) -> None:
    if parts != ["card"]:
        sys.exit(__doc__)
    with tempfile.TemporaryDirectory(prefix="logs") as logs:
        async with chromium(Path(logs)) as each:
            await card(each, PICTURES / "card.jpg", **MOMENT)
    sys.exit(1 if check.found else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
