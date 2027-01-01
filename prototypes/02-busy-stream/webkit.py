#!/usr/bin/env python
"""The game in WebKit, the engine of Safari, in the size of an iPhone held sideways (V5). Pictures go into build/.

    webkit.py

It runs in Playwright's own image, since its WebKit does not start on every Linux. The image is not fetched here: whoever
wants this check gets it once, with the command that is printed when it is missing. No network, two gigabytes at most.

This is no iPhone. It finds what Safari does not know and what does not fit, and says nothing about speed, touch or sound."""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
IMAGE = "mcr.microsoft.com/playwright/python:v1.63.0-noble"
PACKAGES = HERE / "build" / "webkit-packages"  # for the Python of the image; about 130 MB
LIMIT = 110  # seconds
# name: the profile of Playwright, and another height when the bar of Safari takes some of it
PHONES = {"iphone": ("iPhone 15 landscape", None), "iphone-small": ("iPhone SE (3rd gen) landscape", 331)}


def outside() -> int:
    """Starts the image and runs this file in there."""
    if not shutil.which("podman") or subprocess.run(["podman", "image", "exists", IMAGE]).returncode:
        print(f"This check needs podman and one image of 2.4 GB:\n  podman pull {IMAGE}")
        return 1
    if not (PACKAGES / "playwright").is_dir():
        subprocess.run(["uv", "pip", "install", "--quiet", "--target", PACKAGES, "--python-version", "3.12", "--only-binary", ":all:", "playwright==1.63.0", "selenium==4.55.0"], check=True)
    return subprocess.run([
        "timeout", "-k", "5", str(LIMIT), "podman", "run", "--rm", "--init", "--network", "none", "--memory", "2g", "--memory-swap", "2g", "--cpus", "4",
        "-v", f"{ROOT}:/game:ro", "-v", f"{HERE / 'build'}:/game/{HERE.relative_to(ROOT)}/build", "-e", f"PYTHONPATH=/game/{PACKAGES.relative_to(ROOT)}", "-e", "PYTHONDONTWRITEBYTECODE=1",
        IMAGE, "python3", f"/game/{HERE.relative_to(ROOT)}/webkit.py", "inside",
    ]).returncode  # fmt: skip


def ride(browser, name: str, profile: dict, link: str, language: str, plain: bool) -> None:
    """One visit: start, a ride with two thumbs, the end, once more, and a fault."""
    from check import EMPTY, FRAMES, LIT, STATE, TO_FLAG, WAIT, looks_right, must

    ENDS = f"() => {{ if (streamRide.state === 'end') return true; ({EMPTY})(); streamRide.ride.crash = null; }}"  # asked again and again, since a fall would bring viewers back
    where = f"webkit {name} {language[:2]}"
    context = browser.new_context(**profile, locale=language)
    page = context.new_page()
    page.set_default_timeout(15_000)
    if plain:
        page.add_init_script("localStorage.setItem('stream-ride.drawing', 'low')")
    page.on("console", lambda m: must(m.type not in ("error", "warning") or "/send/" in m.location["url"], f"{where}: console {m.text}"))
    page.on("pageerror", lambda error: must("made up" in str(error), f"{where}: {error}"))
    width, height = page.viewport_size["width"], page.viewport_size["height"]
    shot = lambda part: page.screenshot(path=HERE / "build" / f"webkit-{name}-{part}-{language[:2]}.png")  # noqa: E731

    def thumb(kind: str, x: float, y: float) -> None:  # Playwright has only taps for WebKit
        point = [{"identifier": 9, "clientX": x, "clientY": y}]
        page.locator("#picture").dispatch_event(kind, {"touches": [] if kind == "touchend" else point, "targetTouches": [] if kind == "touchend" else point, "changedTouches": point})

    page.goto(link)
    page.wait_for_function("() => globalThis.streamRide?.state")
    now = page.evaluate(STATE)
    must(now["kind"] == "touch" and now["language"] == language[:2], f"{where}: it thinks it is {now['kind']} {now['language']}")
    looks_right(now, f"{where} start")
    shot("start")
    page.evaluate("() => localStorage.setItem('stream-ride.taught', 'yes')")  # with the line that names the buttons
    page.reload()
    page.wait_for_function("() => globalThis.streamRide?.state")
    looks_right(page.evaluate(STATE), f"{where} start, taught")
    shot("taught")
    page.evaluate("() => localStorage.clear()")
    page.reload()
    page.wait_for_function("() => globalThis.streamRide?.state")

    page.touchscreen.tap(width * 0.88, height * 0.45)
    page.wait_for_function("() => streamRide.state === 'ride' && streamRide.ride.lesson?.what === 'pedal' && !document.getElementById('act').hidden")
    page.wait_for_function(LIT, arg=1)
    looks_right(page.evaluate(STATE), f"{where} ride")
    shot("ride")
    for turn in range(8):
        steps = page.evaluate("() => streamRide.ride.steps")
        page.touchscreen.tap(width * (0.31 if turn % 2 else 0.1), height * 0.8)
        page.wait_for_function("(n) => streamRide.ride.steps > n + 40", arg=steps)
    thumb("touchstart", width * 0.7, height * 0.65)
    thumb("touchmove", width * 0.7 - 60, height * 0.65)
    thumb("touchend", width * 0.7 - 60, height * 0.65)
    page.locator("#voice").tap()
    page.wait_for_function("() => streamRide.log.voices === 1")
    now = page.evaluate(STATE)
    must(now["device"] == "touch" and now["heard"] == 8 and now["s"] > 3 and now["yaw"] < -0.3, f"{where}: did not ride {now}")
    looks_right(now, f"{where} ride later")

    page.wait_for_function(ENDS)
    page.evaluate(FRAMES)
    looks_right(page.evaluate(STATE), f"{where} end")
    shot("end")
    page.evaluate(WAIT)
    page.locator("#again").tap()
    page.wait_for_function("() => streamRide.state === 'ride' && streamRide.log.ride === 2")
    flag = page.evaluate("async () => (await import('./rules.js')).FLAGS[1]")  # the tallest end: a new stream from a flag
    page.evaluate(TO_FLAG, [2, flag])
    page.wait_for_function("() => streamRide.ride.flag === 2 && streamRide.ride.saved !== null")
    page.wait_for_function(ENDS)
    page.evaluate(FRAMES)
    looks_right(page.evaluate(STATE), f"{where} end at a flag")
    must(page.locator("#goOn").is_visible(), f"{where}: no new stream from the flag")
    shot("flag")
    page.evaluate(WAIT)
    page.locator("#goOn").tap()
    page.wait_for_function("() => streamRide.state === 'ride' && streamRide.log.ride === 3")
    page.evaluate("() => { setTimeout(() => { throw new Error('made up by a test'); }); }")
    page.wait_for_function("() => !document.getElementById('trouble').hidden")
    context.close()

    context = browser.new_context(**profile, locale=language)  # V1: WebKit cannot be started without 3D graphics, so the page is told that there are none
    page = context.new_page()
    page.add_init_script("HTMLCanvasElement.prototype.getContext = () => null;")
    page.goto(link)
    page.wait_for_function("() => !document.getElementById('trouble').hidden")
    fits = page.evaluate("() => { const box = document.getElementById('trouble'); return [box.scrollHeight <= box.clientHeight, box.scrollWidth <= box.clientWidth, box.querySelectorAll('a').length]; }")
    must(fits == [True, True, 4], f"{where}: the page without 3D graphics: {fits}")
    shot("no3d")
    context.close()


def inside() -> int:
    from playwright.sync_api import sync_playwright

    import for_site
    from check import PLACE, STATE, found, must, serving

    with tempfile.TemporaryDirectory(prefix="webkit", dir=HERE / "build") as top, serving(Path(top), "none") as server, sync_playwright() as play:
        for_site.build(Path(top) / PLACE)
        browser = play.webkit.launch(env=os.environ | {"TMPDIR": top})
        link = f"http://127.0.0.1:{server.server_address[1]}/{PLACE}/"
        for name, (profile, low) in PHONES.items():
            device = {key: value for key, value in play.devices[profile].items() if key != "default_browser_type"}
            if low:
                device["viewport"] = device["viewport"] | {"height": low}
            for language in ("en-GB", "ko-KR"):
                try:
                    ride(browser, name, device, link, language, plain=(name, language) != ("iphone", "en-GB"))  # everything is drawn once; the processor does it here, and that takes long
                except Exception as error:  # say what the page was doing, and go on with the next one
                    page = browser.contexts[-1].pages[-1]
                    must(False, f"webkit {name} {language}: {str(error).splitlines()[0]} The page: {page.evaluate(STATE)}")
                    page.screenshot(path=HERE / "build" / f"webkit-{name}-stopped.png")
                    browser.contexts[-1].close()
                print(f"  {name} {device['viewport']['width']} x {device['viewport']['height']} {language}", flush=True)
        print(f"WebKit {browser.version}\nRESULT: {'PASS' if not found else 'FAIL'}")
        browser.close()
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(inside() if sys.argv[1:] == ["inside"] else outside())
