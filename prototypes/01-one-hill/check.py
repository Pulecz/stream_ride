#!/usr/bin/env python
# /// script
# requires-python = ">=3.14"
# dependencies = ["playwright==1.63.0", "selenium==4.55.0"]
# ///
"""Whole rides in Chromium and Firefox without a window, with keys, a gamepad and two thumbs (A6). Pictures go into build/.

It cannot say whether the ride is smooth (both browsers draw on the processor here) and not whether it is funny."""

import asyncio
import json
import os
import sys
import tempfile
import threading
import time
from pathlib import Path

import serve
from playwright.async_api import async_playwright
from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.common.actions import interaction
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
from selenium.webdriver.support.ui import WebDriverWait

HERE = Path(__file__).resolve().parent
BUILD = HERE / "build"
PHONES = [(667, 375), (844, 390)]
SEED = 7  # the bot gets round with it, see rules.test.js
STATE = """() => { const g = streamRide, r = g.ride, d = document, box = (id) => { const b = d.getElementById(id).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
  return { state: g.state, s: r.s, x: r.x, yaw: g.hands.now.yaw, pitch: g.hands.now.pitch, pushes: r.pushes, refused: r.refused, down: r.crash !== null, viewers: r.viewers, most: r.most, falls: r.falls.length, over: r.over, ride: g.log?.ride, heard: g.log?.pushes.length, device: g.hands.now.device,
    tried: { ...g.hands.now.tried }, chat: d.querySelectorAll("#chat li").length, trouble: d.getElementById("trouble").hidden ? "" : d.getElementById("trouble").textContent, inner: [innerWidth, innerHeight],
    scroll: [scrollX, scrollY, d.documentElement.scrollWidth - d.documentElement.clientWidth, d.documentElement.scrollHeight - d.documentElement.clientHeight], scale: visualViewport.scale, bike: g.bike.map(Math.round), phone: box("phone"), pedals: box("pedals"), stream: box("stream"), again: box("again"), renderer: g.log?.renderer }; }"""
SEEN = "() => document.getElementById(\"ready\").dataset.ready === \"yes\""  # the page has seen all three, the next push starts
PAD = """() => { const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), pad = { connected: true, index: 1, id: "test pad", axes: [0, 0, 0, 0], buttons, mapping: "standard" };
  navigator.getGamepads = () => [null, pad, null, null]; globalThis.testPad = pad; }"""
found: list[str] = []


def must(true: object, what: str) -> None:
    if not true:
        found.append(what)
        print("  FAIL", what, flush=True)


def looks_right(now: dict, where: str) -> None:
    """Nothing scrolls, zooms, leaves the window or lies on something else."""
    width, height = now["inner"]
    must(now["trouble"] == "", f"{where}: the page says {now['trouble']}")
    must(now["scroll"] == [0, 0, 0, 0] and now["scale"] == 1, f"{where}: scrolled or zoomed {now['scroll']} {now['scale']}")
    for name in ("phone", "pedals"):
        left, top, right, bottom = now[name]
        must(left >= 0 and top >= 0 and right <= width and bottom <= height + 1, f"{where}: {name} leaves the window {now[name]}")
    if now["state"] == "ride" and not now["down"]:
        x, y = now["bike"]
        near = 0.035 * width  # half of the bicycle with its bags
        for name in ("phone", "pedals"):
            left, top, right, bottom = now[name]
            must(x + near <= left or x - near >= right or y <= top or y >= bottom, f"{where}: the bicycle at {x} {y} is under the {name} {now[name]}")
    for one, other in (("phone", "pedals"), ("phone", "stream")):
        a, b = now[one], now[other]
        must(a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1], f"{where}: {one} {a} lies on {other} {b}")


class Chromium:
    def __init__(self, browser, link: str) -> None:
        self.browser, self.link = browser, link

    async def page(self, where: str, width: int, height: int, path: str = "", phone: bool = False, before: str = ""):
        context = await self.browser.new_context(viewport={"width": width, "height": height}, has_touch=phone, is_mobile=phone, device_scale_factor=2 if phone else 1)
        page = await context.new_page()
        page.set_default_timeout(60_000)
        page.on("console", lambda m: must(m.type not in ("error", "warning") or "GPU stall" in m.text, f"{where}: console {m.text}"))
        page.on("pageerror", lambda error: must(False, f"{where}: {error}"))
        page.on("request", lambda r: must(r.url.startswith((self.link, "data:")), f"{where}: asks another server {r.url}"))
        if before:
            await page.add_init_script(f"({before})()")
        await page.goto(self.link + path)
        await page.wait_for_function("() => globalThis.streamRide?.state")
        return page

    async def shot(self, page, name: str) -> None:
        await page.screenshot(path=BUILD / f"{name}.png")

    async def bot(self, where: str, width: int, height: int, phone: bool) -> None:
        page = await self.page(where, width, height, f"?bot=both&speed=6&seed={SEED}", phone)
        for metres in range(20, 500, 80):
            await page.wait_for_function("(m) => streamRide.ride.s >= m || streamRide.state === \"end\"", arg=metres)
            looks_right(await page.evaluate(STATE), f"{where} at {metres} m")
            await self.shot(page, f"{where}-{metres:03}")
        await page.wait_for_function("() => streamRide.state === \"end\"")
        now = await page.evaluate(STATE)
        must(now["over"] == "arrived" and now["most"] > 150, f"{where}: the bot ended with {now['over']}, best {now['most']}")
        await self.shot(page, f"{where}-end")
        print(f"  {where}: {now['over']}, {now['falls']} falls, best {now['most']:.0f}, drawn by {now['renderer']}", flush=True)
        await page.context.close()

    async def fall(self) -> None:
        where = "chromium fall"
        page = await self.page(where, 1280, 720, f"?bot=both&seed={SEED}")
        await page.wait_for_function("() => streamRide.ride.s > 25")
        await page.evaluate("() => { streamRide.ride.lean = 1.2; }")
        await page.wait_for_function("() => streamRide.ride.crash")
        for moment in (0.35, 0.9, 1.4):
            await page.evaluate("(t) => new Promise((done) => { const next = () => { const c = streamRide.ride.crash; if (!c || c.at >= t) { streamRide.hold = true; requestAnimationFrame(() => done()); } else requestAnimationFrame(next); }; next(); })", moment)
            now = await page.evaluate(STATE)
            must(now["down"] and now["falls"] == 1, f"{where}: not down at {moment} s")
            looks_right(now, where)
            await self.shot(page, f"chromium-fall-{moment}")
            await page.evaluate("() => { streamRide.hold = false; }")
        await page.wait_for_function("() => !streamRide.ride.crash")
        must((await page.evaluate("() => document.querySelectorAll(\"#cracks .on\").length")) == 1, f"{where}: the screen did not crack")
        await page.context.close()

    async def keys(self) -> None:
        where = "chromium keys"
        page = await self.page(where, 1280, 720)
        await self.shot(page, "chromium-start")
        await page.keyboard.press("Space")
        must((await page.evaluate(STATE))["state"] == "start", f"{where}: starts before all three hands were tried")
        await page.keyboard.press("KeyA")
        await page.keyboard.press("KeyD")
        await page.mouse.move(640, 360)
        await page.mouse.move(980, 300, steps=4)
        await page.wait_for_function("() => streamRide.hands.ready()")
        await page.keyboard.press("Space")
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        for turn in range(8):
            await page.keyboard.press("KeyA" if turn % 2 else "KeyD")
            await page.wait_for_function("(n) => streamRide.log.pushes.length > n", arg=turn)
            await page.wait_for_function("(t) => streamRide.ride.steps > t", arg=await page.evaluate("() => streamRide.ride.steps + 40"))
        now = await page.evaluate(STATE)
        must(now["heard"] == 8 and now["s"] > 3 and now["yaw"] > 0.5, f"{where}: did not ride {now}")
        looks_right(now, where)
        await self.shot(page, "chromium-keys")
        await page.evaluate("() => dispatchEvent(new Event(\"blur\"))")
        stood = await page.evaluate("() => streamRide.ride.steps")
        await page.evaluate("() => new Promise((done) => { let n = 0; const next = () => (++n > 5 ? done() : requestAnimationFrame(next)); next(); })")
        must(await page.evaluate("() => streamRide.ride.steps") == stood, f"{where}: rides on while the window is away")
        await page.keyboard.press("KeyA")
        await page.wait_for_function("(n) => streamRide.ride.steps > n", arg=stood)
        for size in ((2560, 1080), (1024, 768)):
            await page.set_viewport_size({"width": size[0], "height": size[1]})
            await page.wait_for_function("(w) => innerWidth === w && Math.abs(streamRide.frame.x + streamRide.frame.w - w) < 40", arg=size[0])
            looks_right(await page.evaluate(STATE), f"{where} at {size}")
            await self.shot(page, f"chromium-{size[0]}")
        await self.end_and_again(page, where, lambda: page.keyboard.press("Space"))
        await page.context.close()

    async def end_and_again(self, page, where: str, press) -> None:
        async with page.expect_response(lambda r: r.url.endswith("/log")) as written:
            await page.evaluate("() => { streamRide.ride.viewers = 0.001; }")
        must((await written.value).status == 200, f"{where}: the log was not written")
        await page.wait_for_function("() => streamRide.state === \"end\"")
        now = await page.evaluate(STATE)
        left, top, right, bottom = now["again"]
        must(left >= 0 and top >= 0 and right <= now["inner"][0] and bottom <= now["inner"][1], f"{where}: the button is outside {now['again']}")
        await self.shot(page, where.replace(" ", "-") + "-end")
        await page.evaluate("() => new Promise((done) => { const from = performance.now(), next = () => (performance.now() - from > 400 ? done() : requestAnimationFrame(next)); next(); })")  # the button is deaf for 350 ms on purpose
        await press()
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 2")

    async def thumbs(self, width: int, height: int) -> None:
        where = f"chromium thumbs {width}"
        page = await self.page(where, width, height, phone=True)
        wire = await page.context.new_cdp_session(page)
        await self.shot(page, f"chromium-start-{width}")
        aim, left, right = {"x": width * 0.8, "y": height * 0.75, "id": 1}, {"x": width * 0.1, "y": height * 0.8, "id": 2}, {"x": width * 0.31, "y": height * 0.8, "id": 2}

        async def touch(kind: str, *points: dict) -> None:
            await wire.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": list(points)})

        await touch("touchStart", left)
        await touch("touchEnd")
        await touch("touchStart", right)
        await touch("touchEnd")
        must(not await page.evaluate("() => streamRide.hands.ready()"), f"{where}: ready without the aim")
        await touch("touchStart", aim)
        await touch("touchMove", aim | {"x": aim["x"] - 70})
        await page.wait_for_function("() => streamRide.hands.ready()")
        aim["x"] -= 70
        await page.wait_for_function(SEEN)
        for turn in range(12):  # the aiming thumb stays down and moves while the other one pedals; the first push only starts
            steps = await page.evaluate("() => streamRide.ride.steps")
            await touch("touchStart", aim, left if turn % 2 else right)
            aim["x"] += 12
            await touch("touchMove", aim, left if turn % 2 else right)
            await touch("touchEnd", left if turn % 2 else right)  # the finger that lifts, not the one that stays
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 40 || streamRide.state !== \"ride\"", arg=steps)
        now = await page.evaluate(STATE)
        must(now["state"] == "ride" and now["device"] == "touch" and now["heard"] == 11 and now["s"] > 3, f"{where}: did not ride {now}")
        must(now["yaw"] > 0.3, f"{where}: the aim did not follow the thumb while the other pedalled, {now['yaw']}")
        looks_right(now, where)
        await self.shot(page, f"chromium-thumbs-{width}")
        await touch("touchEnd")
        for x in (0.1, 0.8):  # two quick taps on one place would zoom an ordinary page
            for _ in range(2):
                await touch("touchStart", {"x": width * x, "y": height * 0.6, "id": 3})
                await touch("touchEnd")
        looks_right(await page.evaluate(STATE), f"{where} after double taps")

        async def press() -> None:  # the aiming thumb was just dragging, and at once taps the button: Chrome may send no click then
            left, top, right, bottom = (await page.evaluate(STATE))["again"]
            button = {"x": (left + right) / 2, "y": (top + bottom) / 2, "id": 4}
            swipe = {"x": width * 0.8, "y": height * 0.8, "id": 5}
            await touch("touchStart", swipe)
            for step in range(1, 6):
                await touch("touchMove", swipe | {"x": swipe["x"] - 25 * step})
            await touch("touchEnd")
            await page.evaluate("() => addEventListener(\"click\", () => { window.clicked = true; }, true)")
            await touch("touchStart", button)
            await touch("touchEnd")

        await self.end_and_again(page, where, press)
        await page.context.close()

    async def pad(self) -> None:
        where = "chromium gamepad"
        page = await self.page(where, 1280, 720, before=PAD)

        async def push(button: int) -> None:
            await page.evaluate("(b) => new Promise((done) => { testPad.buttons[b] = { pressed: true, value: 1 }; requestAnimationFrame(() => requestAnimationFrame(() => { testPad.buttons[b] = { pressed: false, value: 0 }; requestAnimationFrame(() => requestAnimationFrame(done)); })); })", button)

        await push(4)
        await push(5)
        await page.evaluate("() => { testPad.axes[2] = -0.7; testPad.axes[3] = -0.3; }")
        await page.wait_for_function("() => streamRide.hands.ready()")
        await page.wait_for_function(SEEN)
        await push(4)
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        for turn in range(6):
            steps = await page.evaluate("() => streamRide.ride.steps")
            await push(7 if turn % 2 else 6)
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 40", arg=steps)
        now = await page.evaluate(STATE)
        must(now["device"] == "gamepad" and now["heard"] == 6 and now["yaw"] < -0.5 and now["pitch"] > 0.05, f"{where}: did not ride {now}")
        await self.end_and_again(page, where, lambda: push(0))
        await page.context.close()


async def chromium(link: str) -> None:
    with tempfile.TemporaryDirectory(prefix="ride") as folder:
        async with async_playwright() as play:
            browser = await play.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"], env=os.environ | {"TMPDIR": folder})
            each = Chromium(browser, link)
            jobs = [each.keys(), each.pad(), each.fall(), each.bot("chromium-pc", 1600, 900, False), each.bot("chromium-phone", 844, 390, True)] + [each.thumbs(*size) for size in PHONES]
            for result in await asyncio.gather(*jobs, return_exceptions=True):
                if isinstance(result, Exception):
                    must(False, f"chromium: {type(result).__name__} {result}")
            print("  chromium", browser.version, flush=True)
            await browser.close()


def firefox(what: str, link: str) -> None:
    """The system's Firefox: keys and mouse, two thumbs, or a ride of the bot."""
    with tempfile.TemporaryDirectory(prefix="ride") as folder:
        options = webdriver.FirefoxOptions()
        options.binary_location = "/usr/bin/firefox"
        options.add_argument("-headless")
        options.set_preference("webgl.force-enabled", True)
        if what == "thumbs":
            options.set_preference("dom.w3c_touch_events.enabled", 1)
            options.set_preference("ui.primaryPointerCapabilities", 1)
            options.set_preference("full-screen-api.enabled", False)  # the page asks for it, and the size under test would be gone
        driver = webdriver.Firefox(options=options, service=webdriver.FirefoxService("/usr/bin/geckodriver", env=os.environ | {"TMPDIR": folder}))
        try:
            firefox_part(driver, what, link)
        finally:
            driver.quit()


def firefox_part(driver, what: str, link: str) -> None:
    where, wait = f"firefox {what}", WebDriverWait(driver, 30, 0.05)
    state = lambda: driver.execute_script(f"return ({STATE})()")  # noqa: E731

    def until(script: str, *given: object) -> None:
        try:
            wait.until(lambda d: d.execute_script(f"return {script}", *given))
        except TimeoutException:
            raise TimeoutError(f"{where}: never came: {script}. The page: {driver.execute_script('return [document.body.className, innerWidth, innerHeight, document.fullscreenElement !== null]')} {state()}") from None

    width, height = PHONES[1] if what == "thumbs" else (1280, 720)
    driver.set_window_size(width, height)
    extra = driver.execute_script("return [outerWidth - innerWidth, outerHeight - innerHeight]")
    driver.set_window_size(width + extra[0], height + extra[1])
    driver.get(link + (f"?bot=both&speed=8&seed={SEED}" if what == "bot" else ""))
    until("globalThis.streamRide?.state")
    if what == "bot":
        until("streamRide.ride.s > 60")
        driver.save_screenshot(str(BUILD / "firefox-pc.png"))
        until("streamRide.state === \"end\"")
        must(state()["over"] == "arrived", f"{where}: ended with {state()['over']}")
    else:
        must(state()["inner"] == [width, height], f"{where}: the window is {state()['inner']}")

        def key(name: str) -> None:
            ActionChains(driver, 0).key_down(name).key_up(name).perform()

        def finger(*places: tuple[float, float]) -> None:
            touch = ActionBuilder(driver, PointerInput(interaction.POINTER_TOUCH, "thumb"), duration=60)
            hand = touch.pointer_action
            hand.move_to_location(int(places[0][0] * width), int(places[0][1] * height)).pointer_down()
            for x, y in places[1:]:
                hand.move_to_location(int(x * width), int(y * height))
            hand.pointer_up()
            touch.perform()

        if what == "keys":
            sides = [lambda: key("a"), lambda: key("d")]
            mouse = ActionBuilder(driver, duration=40)
            mouse.pointer_action.move_to_location(640, 360).move_to_location(400, 300)
            sides[0]()
            sides[1]()
            mouse.perform()
        else:
            sides = [lambda: finger((0.1, 0.8)), lambda: finger((0.31, 0.8))]
            sides[0]()
            sides[1]()
            finger((0.8, 0.8), (0.7, 0.8), (0.6, 0.75))
        until(SEEN.removeprefix("() => "))
        sides[0]()
        until("streamRide.state === \"ride\"")
        for turn in range(8):
            steps = driver.execute_script("return streamRide.ride.steps")
            sides[(turn + 1) % 2]()
            until("streamRide.ride.steps > arguments[0] + 40", steps)
        now = state()
        must(now["heard"] == 8 and now["s"] > 3 and now["yaw"] < -0.2, f"{where}: did not ride {now}")
        looks_right(now, where)
        driver.save_screenshot(str(BUILD / f"firefox-{what}.png"))
    looks_right(state(), where)
    print(f"  {where}: ok, drawn by {state()['renderer']}" if not any(f.startswith(where) for f in found) else f"  {where}: see above", flush=True)


async def main(only: list[str]) -> None:
    """only: names of parts, for the search after a mistake; without them everything runs, and only that is a RESULT."""
    began = time.monotonic()
    BUILD.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="logs", dir=BUILD) as logs:
        server = serve.Server("127.0.0.1", 0, Path(logs))
        thread = threading.Thread(target=server.serve_forever, args=(0.05,))
        thread.start()
        link = f"http://127.0.0.1:{server.port}/"
        jobs = {"chromium": lambda: chromium(link)} | {f"firefox-{what}": lambda what=what: asyncio.to_thread(firefox, what, link) for what in ("keys", "thumbs", "bot")}
        try:
            for result in await asyncio.gather(*(jobs[name]() for name in only or jobs), return_exceptions=True):
                if isinstance(result, Exception):
                    must(False, f"{type(result).__name__}: {result}")
        finally:
            server.shutdown()
            thread.join()
            server.server_close()
        rides = [json.loads(file.read_text("utf-8")) for file in Path(logs).glob("*.json")]
        if only:
            sys.exit(f"only {only}: {found or 'nothing found'}")
        must(len(rides) == 7, f"7 rides ended, {len(rides)} were written")
        must({ride["device"] for ride in rides} == {"keys", "gamepad", "touch", "bot both"}, "a device is missing in the logs")
    print(f"{time.monotonic() - began:.0f} s\nRESULT: {'PASS' if not found else 'FAIL'}")
    sys.exit(1 if found else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))

