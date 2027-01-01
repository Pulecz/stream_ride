#!/usr/bin/env python
# /// script
# requires-python = ">=3.14"
# dependencies = ["playwright==1.63.0", "selenium==4.55.0"]
# ///
"""Whole rides in Chromium and Firefox without a window, with keys, a gamepad and two thumbs, on five devices
and in two languages (E6), the brake together with everything else (E1), a visit to the folder for the site (E8), and
how long a picture takes on this PC's graphics card (E7). Pictures go into build/.

It cannot say whether a ride is smooth on a real phone, and not whether it is funny."""

import asyncio
import contextlib
import functools
import hashlib
import http.server
import itertools
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import traceback
from pathlib import Path
from urllib.parse import urljoin

import for_site
import pages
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
# name: width, height, thumbs, language. The laptop has a touch screen too, but its main pointer is exact.
DEVICES = {"phone-small": (667, 375, True, "ko-KR"), "phone": (844, 390, True, "en-GB"), "tablet": (1024, 768, True, "ko-KR"), "laptop": (1366, 768, False, "ko-KR"), "pc": (1600, 900, False, "en-US")}
PLACE = "streams/extra/stream-ride"  # where the folder will lie on the site
# The policy of that site, word for word (read 2026-12-28).
POLICY = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; worker-src blob:; frame-src https://www.youtube-nocookie.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
AT_ONCE = 3  # browsers; all of them at once took 12 GB and every processor, and the PC has other work too
SEED = 7  # the bot gets round with it, see rules.test.js
SEEDS = (3, 7, 12, 21)  # whose best moments are looked at (F1)
DRAWN = """([screen, name]) => { const button = document.querySelector(`#${screen} .${name}`), { quality, state } = streamRide; return { state, says: button.textContent.trim(), crossed: button.classList.contains("off"), level: quality.level, shadows: quality.shadows, drawing: localStorage.getItem("stream-ride.drawing"), quiet: localStorage.getItem("stream-ride.quiet") }; }"""
STATE = """() => { const g = streamRide, r = g.ride, d = document, box = (id) => { const e = d.getElementById(id), b = e.getBoundingClientRect(); return !b.width || getComputedStyle(e).visibility === "hidden" ? null : [b.left, b.top, b.right, b.bottom].map(Math.round); };
  return { state: g.state, brake: g.hands.now.brake, stands: r.still > 0, v: r.v, paused: g.paused, steps: r.steps, act: r.act?.what, owed: r.owed, s: r.s, x: r.x, yaw: g.hands.now.yaw, pitch: g.hands.now.pitch, pushes: r.pushes, voices: g.log?.voices, kind: d.body.dataset.kind, language: d.documentElement.lang, down: r.crash !== null, viewers: r.viewers, most: r.most, falls: r.falls.length, over: r.over, ride: g.log?.ride, heard: g.log?.pushes.length, device: g.hands.now.device,
    lesson: r.lesson?.what, lessons: r.lessons.length, chat: d.querySelectorAll("#chat li").length, trouble: d.getElementById("trouble").hidden ? "" : d.getElementById("trouble").textContent, inner: [innerWidth, innerHeight],
    scroll: [scrollX, scrollY, d.documentElement.scrollWidth - d.documentElement.clientWidth, d.documentElement.scrollHeight - d.documentElement.clientHeight], scale: visualViewport.scale, bike: g.bike.map(Math.round), phone: box("phone"), pedals: box("pedals"), stream: box("stream"), voice: box("voice"), squeeze: box("brake"), act: box("act"), bubble: box("bubble"), again: box("again"), told: box("told"), box: box("box"), inbox: [...d.querySelectorAll("#box:not([hidden]) :is(label, textarea, button, p)")].map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }), kept: box("kept"),
    words: [...d.querySelectorAll("#start > *")].map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }).filter((b) => b[2] > b[0] && b[3] > b[1]), renderer: g.log?.renderer }; }"""
# A device that has ridden often: ten scores and a picture in each of the 17 frames, as large as real ones, all of them worse than what comes.
FULL = """() => { const canvas = Object.assign(document.createElement("canvas"), { width: 320, height: 201 }), pen = canvas.getContext("2d"), album = {};
  for (const [i, kind] of "goat fan soup puddle sunset rider sheep scooter train ufo rocket yeti truck band tape party crash".split(" ").entries()) { for (let n = 0; n < 700; n++) { pen.fillStyle = `hsl(${i * 27 + n % 40} 60% ${30 + n % 50}%)`; pen.fillRect((n * 73) % 320, (n * 41) % 201, 26, 17); } album[kind] = { brought: 1.5, picture: canvas.toDataURL("image/jpeg", 0.7) }; }
  localStorage.setItem("stream-ride.album.1", JSON.stringify(album)); localStorage.setItem("stream-ride.scores.4.easy", JSON.stringify({ rides: 1234, best: Array.from({ length: 10 }, (_, i) => ({ score: 1000 - i, viewers: 100, metres: 848, falls: 10, at: 1.79e12 })) })); }"""
ALBUM = "() => ({ large: document.querySelectorAll('#album figure').length, full: [...document.querySelectorAll('#frames li.full img')].filter((i) => i.complete && i.naturalWidth === 320).length, fresh: document.querySelectorAll('#frames li.fresh').length, all: document.querySelectorAll('#frames li').length, size: (localStorage.getItem('stream-ride.album.1') ?? '').length, pictures: [...document.querySelectorAll('#frames img')].map((i) => i.src) })"
LIT = "(side) => { const lit = [...document.querySelectorAll('#pedals .next')]; return lit.length === 1 && Number(lit[0].dataset.side) === side; }"  # V3: this pedal and no other
WROTE = "The goat made me laugh, and N did not start a ride."
EMPTY = "() => { const r = streamRide.ride; r.s = Math.max(r.s, 101); r.lessons = []; r.lesson = null; r.things = []; r.acts = []; r.act = null; r.cheek = r.owed = 0; r.nextCheek = 1e9; r.viewers = 0.001; }"  # nothing left to film, so nobody comes back; behind the first 100 metres, where they may leave
# K4: shortly before flag n with little left; what there is after the new stream; and how long the press took to get there.
TO_FLAG = """async ([n, flag]) => { const { bend } = await import("./rules.js"), r = streamRide.ride; r.lessons = []; r.lesson = null; r.things = r.things.filter((o) => o.s > flag + 9); r.acts = r.acts.filter((a) => a.s > flag + 9); r.act = r.crash = r.tape = null;
  r.flag = n - 1; r.s = flag - 2; r.way = r.took = 0; r.x = bend(r.s); r.v = 5; r.lean = r.leanTo = r.sway = r.swayTo = 0; r.viewers = 60; r.battery = 0.4; r.most = 432; }"""
BACK = "() => { const r = streamRide.ride; return { seed: r.seed, s: r.s, viewers: r.viewers, battery: r.battery, again: r.again, flag: r.flag, most: r.most, things: r.things.length, from: streamRide.log.flag }; }"
PRESSED = "for (const type of ['keydown', 'touchstart']) addEventListener(type, () => { window.pressedAt = performance.now(); }, true);"
RIDES_AGAIN = "streamRide.state === 'ride' && streamRide.log.ride === n && streamRide.ride.saved && streamRide.ride.steps > streamRide.ride.saved.steps && performance.now() - window.pressedAt"
# What lies where on some roads, as text: the same in every browser and in Node, or two people would not ride the same one (G7).
ROADS = "(R) => JSON.stringify([1, 7, 20818, 20819, 123456, 999999].map((seed) => { const r = R.newRide(seed); return [r.drawn, r.acts.map((a) => [a.what, a.s.toFixed(6)]), r.things.map((t) => [t.kind, t.s.toFixed(6), t.x.toFixed(6)])]; }))"
LIES = "() => JSON.stringify(streamRide.ride.things.filter((t) => ['hole', 'puddle', 'soup', 'crossing'].includes(t.kind)).map((t) => [t.kind, t.s.toFixed(3), t.x.toFixed(3)]))"  # what never walks away
WAIT = "() => new Promise((done) => { const from = performance.now(), next = () => (performance.now() - from > 950 ? done() : requestAnimationFrame(next)); next(); })"  # the end screen is deaf for 900 ms on purpose, its buttons for 350
FRAMES = "() => new Promise((done) => { let n = 0; const next = () => (++n > 5 ? done() : requestAnimationFrame(next)); next(); })"
# What has to be true before the picture of an event is taken: that it is in full swing.
NEWS = {"train": "a.train && Math.abs(a.train.x - r.x) < 12", "sheep": "a.flock.some((o) => Math.abs(o.x - r.x) < 2)", "scooter": "r.s - a.thing.s < 6", "ufo": "a.at > 4", "rocket": "a.at > 3.2", "wind": "a.at > 1.5", "still": "r.still > 0.5", "fast": "a.at > 0.5", "eat": "a.thing.bites > 0.5", "toilet": "r.away > 0"}
CALL = """async (what) => { const R = await import("./rules.js"), r = streamRide.ride, add = (kind, d, x, more = {}) => { const o = { kind, s: r.s + d, x: R.bend(r.s + d) + x, fresh: 1, seen: 0, passed: false, ...more }; r.things.push(o); return o; };
  Object.assign(r, { act: null, rest: 0, viewers: 300, battery: 2.5, rescued: 1, crash: null, lean: 0, leanTo: 0, v: 5, belly: null, acts: [], wet: 0, cracks: 0, rider: null, s: what === "fast" ? 394 : what === "toilet" ? 312 : 118 }); r.x = R.bend(r.s);
  for (const o of r.things) if (Math.abs(o.s - r.s) < 60) o.passed = o.gone = true;  // nothing in the way that has nothing to do with it
  const act = { s: r.s, what }; if (what === "train") { act.thing = add("crossing", 24, 0, { down: 0, blinks: false }); add("rails", 24 + R.TRAIN.track, 0); } if (what === "sheep") act.flock = Array.from({ length: 7 }, (_, i) => add("sheep", 26 + (i % 3) * 0.5, 3.3 + 0.95 * i, { goes: -1 })); if (what === "eat") act.thing = add("soup", 20, 3.1);
  if (what === "rocket") act.pad = { s: r.s + 42, side: 1 };
  if (what === "toilet") r.belly = 0; else r.acts = [act]; streamRide.world.room(r); }"""
# G3, L2: on the way to crossing n; before the first one a puddle dare is running, as on the ride on which it covered the way. From then on every picture is asked what the card said.
TO_FORK = """async (n) => { const R = await import("./rules.js"), r = streamRide.ride, { from, parted } = R.FORKS[n]; r.lessons = []; r.lesson = null; r.acts = []; r.act = r.crash = r.tape = null; r.s = from - (n === 0 ? R.SIGN.quiet + 2 : 33); r.x = R.bend(r.s); r.v = 5; r.lean = r.leanTo = 0; r.viewers = 400; r.battery = 2.5; r.rescued = 1; r.cracks = 0;
  for (const o of r.things) if (o.kind === "hole" || o.kind === "puddle") o.gone = o.passed = true;
  if (n === 0) { const thing = { kind: "puddle", s: from + 10, x: R.bend(from + 10) - 3, fresh: 1, seen: 0, passed: false }; r.things.push(thing); r.acts = [{ s: r.s, what: "puddle", thing }]; streamRide.world.room(r); }
  const kept = globalThis.kept = { said: [], dare: false, from: 0, ahead: 0 }, act = document.getElementById("act");
  const next = () => { kept.dare ||= !r.asked && act.dataset.what === "act" && !act.hidden; if (r.took) return; if (r.asked && !r.crash && !r.tape) { if (!kept.from) { kept.from = performance.now(); kept.ahead = (parted.from - r.s) / r.v; } kept.said.push(act.hidden ? "" : act.dataset.what); } requestAnimationFrame(next); }; requestAnimationFrame(next); }"""
TIMES = """() => { const g = streamRide, gl = g.renderer.getContext(), one = new Uint8Array(4), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one), each = []; g.paint(); wait();
  for (let i = 0; i < 24; i++) { const from = performance.now(); g.paint(); wait(); each.push(performance.now() - from); } return [each.sort((a, b) => a - b)[12], g.drawn.calls, g.drawn.triangles]; }"""
PAD = """() => { const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), pad = { connected: true, index: 1, id: "test pad", axes: [0, 0, 0, 0], buttons, mapping: "standard" };
  navigator.getGamepads = () => [null, pad, null, null]; globalThis.testPad = pad; }"""
# Each time the album takes a picture: the same picture once more, small, with and without the thing it is named after. What differs is what can be seen of it.
PIXELS = """() => { let T = null, to = null; const wide = 120, high = 75, old = CanvasRenderingContext2D.prototype.drawImage; import("./vendor/three/three.module.js").then((module) => { T = module; });
  const small = (g) => { const all = new Uint8Array(wide * high * 4); g.renderer.setRenderTarget(to); g.renderer.clear(); g.renderer.render(g.world.scene, g.lens); g.renderer.readRenderTargetPixels(to, 0, 0, wide, high, all); g.renderer.setRenderTarget(null); return all; };
  const part = (g, kind) => { if (kind === "crash") return "-"; to ??= new T.WebGLRenderTarget(wide, high);
    if (kind === "sunset") { const { u, w } = g.ride.spot, at = 4 * (wide * Math.floor(high * (w + 1) / 2) + Math.floor(wide * (u + 1) / 2)), whole = small(g), hides = g.world.scene.children.filter((o, i) => i && o.visible && !o.isLight); for (const o of hides) o.visible = false; const sky = small(g); for (const o of hides) o.visible = true; return Math.abs(whole[at] - sky[at]) + Math.abs(whole[at + 1] - sky[at + 1]) < 24 ? "-" : 0; } // nothing but sky where the sun is
    const things = g.world.shown(kind), whole = small(g); for (const o of things) o.visible = false; const rest = small(g); for (const o of things) o.visible = true;
    let n = 0; for (let i = 0; i < whole.length; i += 4) if (Math.abs(whole[i] - rest[i]) + Math.abs(whole[i + 1] - rest[i + 1]) + Math.abs(whole[i + 2] - rest[i + 2]) > 24) n++; if (!n) (globalThis.unseen ??= {})[kind] = { things: things.length, empty: whole.every((v) => v === 0), lost: g.renderer.getContext().isContextLost(), level: g.quality.level, tape: g.ride.tape && { ...g.ride.tape }, spot: g.ride.spot, yaw: g.ride.yaw, pitch: g.ride.pitch, s: g.ride.s, lens: g.lens.position.toArray(), picture: Array.from(whole) }; // for whoever has to find out why
    return Math.round(1000 * n / (wide * high)) / 10; };
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { old.apply(this, a); const g = globalThis.streamRide; if (a.length === 9 && g?.ride.inPicture && T) { const all = part(g, g.ride.inPicture), k = g.renderer.getPixelRatio(), { width, height } = document.getElementById("phone").getBoundingClientRect(); this.canvas.seenPart = all === "-" ? all : Math.round(10 * all * (width * height * k * k) / (a[3] * a[4])) / 10; } }; }"""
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
    boxes = {name: now[name] for name in ("phone", "pedals", "voice", "squeeze", "act", "stream", "told", "kept") if now[name]}
    if now["state"] == "start":
        boxes |= {f"line {n}": box for n, box in enumerate(now["words"])}
    for name, (left, top, right, bottom) in [*boxes.items(), *((f"line {n} of the feedback", box) for n, box in enumerate(now["inbox"]))]:
        must(left >= 0 and top >= 0 and right <= width and bottom <= height + 1, f"{where}: {name} leaves the window {[left, top, right, bottom]}")
    if now["state"] == "ride" and not now["down"]:
        x, y = now["bike"]
        near = 0.035 * width  # half of the bicycle with its bags
        for name in boxes.keys() & {"phone", "pedals", "voice", "squeeze", "act"}:
            left, top, right, bottom = boxes[name]
            must(x + near <= left or x - near >= right or y <= top or y >= bottom, f"{where}: the bicycle at {x} {y} is under the {name} {boxes[name]}")
    for (one, a), (other, b) in itertools.combinations(boxes.items(), 2):
        must(a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1], f"{where}: {one} {a} lies on {other} {b}")


def came_back(now: dict, took: float, where: str, n: int, flag: float, road: int) -> None:
    """K4: on the same road, at the flag, within a second, and with enough to go on."""
    must(took < 1000, f"{where}: rides only {took:.0f} ms after the press")
    must(now["seed"] == road and flag <= now["s"] < flag + 6 and now["viewers"] >= 95 and now["battery"] > 0.95 and now["again"] == now["flag"] == now["from"] == n and now["most"] >= 432 and now["things"] > 0, f"{where}: came back as {now}")
    print(f"  {where}: rides after {took:.0f} ms", flush=True)


class Chromium:
    def __init__(self, browser, link: str) -> None:
        self.browser, self.link, self.open = browser, link, {}

    async def page(self, where: str, width: int, height: int, path: str = "", phone: bool = False, before: str = "", language: str = "en-US", scale: float | None = None):
        context = await self.browser.new_context(viewport={"width": width, "height": height}, has_touch=phone, is_mobile=phone, device_scale_factor=scale or (2 if phone else 1), locale=language)
        page = await context.new_page()
        page.set_default_timeout(30_000)
        page.on("console", lambda m: must(m.type not in ("error", "warning") or "GPU stall" in m.text or "/send/" in m.location["url"], f"{where}: console {m.text}"))  # the browser itself complains when the program for feedback says no
        page.on("pageerror", lambda error: must(False, f"{where}: {error}"))
        page.on("request", lambda r: must(r.url.startswith((urljoin(self.link, "/"), "data:")), f"{where}: asks another server {r.url}"))
        if before:
            await page.add_init_script(f"({before})()")
        self.open[page] = where
        page.on("close", lambda p: self.open.pop(p, None))
        await page.goto(self.link + path)
        await page.wait_for_function("() => globalThis.streamRide?.state")
        return page

    async def shot(self, page, name: str) -> None:
        await page.screenshot(path=BUILD / f"{name}.png")

    async def bot(self, device: str) -> None:
        where, (width, height, phone, language) = f"chromium-{device}", DEVICES[device]
        page = await self.page(where, width, height, f"?bot=both&speed=6&seed={SEED}", phone, before=FULL, language=language)
        for metres in range(20, 840, 117):
            await page.wait_for_function("(m) => streamRide.ride.s >= m || streamRide.state === \"end\"", arg=metres)
            looks_right(await page.evaluate(STATE), f"{where} at {metres} m")
            await self.shot(page, f"{where}-{metres:03}")
        await page.wait_for_function("() => streamRide.state === \"end\"")
        now = await page.evaluate(STATE)
        must(now["over"] == "arrived" and now["most"] > 150, f"{where}: the bot ended with {now['over']}, best {now['most']}")
        await self.both_languages(page, f"{where}-end")
        album = await page.evaluate(ALBUM)
        must(album["large"] == 4 and album["full"] == album["all"] == 17 and album["fresh"] == 0, f"{where}: the full album shows {album | {'pictures': 0}}")
        print(f"  {where}: {now['over']}, {now['falls']} falls, best {now['most']:.0f}, drawn by {now['renderer']}", flush=True)
        await page.context.close()

    async def both_languages(self, page, name: str) -> None:
        """F6: the end screen, with a picture of each language."""
        for _ in range(2):
            await page.evaluate(FRAMES)
            now = await page.evaluate(STATE)
            looks_right(now, f"{name} {now['language']}")
            await self.shot(page, f"{name}-{now['language']}")
            await page.locator("#end .language").click()

    async def first_end(self, device: str) -> None:
        """F6: the end of a first ride in which nothing was filmed."""
        where, (width, height, phone, language) = f"first-{device}", DEVICES[device]
        page = await self.page(where, width, height, "?bot=road", phone, language=language)
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === \"end\"")
        await self.both_languages(page, f"{where}-end")
        album = await page.evaluate(ALBUM)
        must(album["all"] == 17 and album["full"] == album["large"] == 0, f"{where}: the empty album shows {album}")
        await page.evaluate(WAIT)  # L1: another level from here, and the same road on it
        if device == "pc":  # N1: on the PC of whoever makes the game a text lands in a file; main() looks into it
            await page.locator("#feedback").click()
            await page.locator("#letter").fill(WROTE)
            looks_right(await page.evaluate(STATE), f"{where} feedback")
            await self.shot(page, f"{where}-box")
            await page.locator("#send").click()
            await page.wait_for_function("() => document.getElementById('box').hidden && document.getElementById('feedback').disabled")
            await page.locator("#end .language").click()
            must(await page.locator("#feedback").is_disabled(), f"{where}: after a change of the language the same text can be sent again")
            await page.locator("#end .language").click()
        road = await page.evaluate("() => streamRide.ride.seed")
        await self.chooses(page, "end", "hard", phone, f"{where}-end")
        looks_right(await page.evaluate(STATE), f"{where}-end on hard")
        await self.settings(page, "end", phone, f"{where}-end")
        await self.shot(page, f"{where}-settings")
        await page.evaluate("() => document.getElementById('again').click()")
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 2")
        now = await page.evaluate("async () => { const R = await import('./rules.js'), r = streamRide.ride; return [r.seed, r.level, streamRide.log.difficulty, r.things.length > R.newRide(r.seed, true, 'easy').things.length]; }")
        must(now == [road, "hard", "hard", True], f"{where}: after hard was chosen the ride is {now}")
        kept = await page.evaluate("() => [streamRide.log.graphics, streamRide.quality.level, !document.getElementById('muted').hidden]")
        must(kept == ["low", 5 if phone else 6, True], f"{where}: a ride with Low and without sound has {kept}")
        if phone:  # the letter was typed, so it thinks of keys now
            await page.evaluate("() => { streamRide.hands.now.device = \"touch\"; dispatchEvent(new Event(\"resize\")); }")
            await page.evaluate(FRAMES)
        looks_right(await page.evaluate(STATE), f"{where} without sound")
        await self.shot(page, f"{where}-muted")
        await page.context.close()

    async def chooses(self, page, screen: str, level: str, thumbs: bool, where: str) -> None:
        """L1: one press chooses a level, says what it means, and starts nothing."""
        button = page.locator(f"#{screen} [data-level={level}]")
        await (button.tap() if thumbs else button.click())
        now = await page.evaluate("(screen) => [streamRide.state, [...document.querySelectorAll(`#${screen} [data-level]`)].filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.dataset.level), document.getElementById('level').textContent !== '']", screen)
        must(now == [screen, [level], True], f"{where}: {level} was pressed, and now it is {now}")

    async def settings(self, page, screen: str, thumbs: bool, where: str) -> None:
        """N10: each press changes how much is drawn or whether there is sound, says so, and starts nothing. Ends with Low and no sound."""
        seen = []
        for name, times in (("drawing", 4), ("sound", 3)):
            button = page.locator(f"#{screen} .{name}")
            for _ in range(times):
                await (button.tap() if thumbs else button.click())
                seen.append(await page.evaluate(DRAWN, [screen, name]))
                looks_right(await page.evaluate(STATE), f"{where} {seen[-1]}")
        least = 5 if thumbs else 6
        must([(one["state"], one["drawing"], one["level"], one["shadows"]) for one in seen[:4]] == [(screen, "low", least, False), (screen, "high", 0, True), (screen, "auto", 0, True), (screen, "low", least, False)], f"{where}: {seen[:4]}")
        must([(one["state"], one["quiet"], one["crossed"]) for one in seen[4:]] == [(screen, "yes", True), (screen, "no", False), (screen, "yes", True)], f"{where}: {seen[4:]}")
        must(len({one["says"] for one in seen}) == 5, f"{where}: says {[one['says'] for one in seen]}")

    async def start(self, device: str) -> None:
        """The page knows what it runs on, fits in both languages, and changes when other hands are used."""
        where, (width, height, thumbs, language) = f"{device} start", DEVICES[device]
        touch_laptop = "() => { Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 10 }); globalThis.ontouchstart = null; }" if device == "laptop" else ""
        page = await self.page(where, width, height, phone=thumbs, before=touch_laptop, language=language)
        now = await page.evaluate(STATE)
        must(await page.locator("#teach").is_hidden(), f"{where}: offers to teach again before anybody has learnt it")
        must(now["kind"] == ("touch" if thumbs else "desktop") and now["language"] == language[:2], f"{where}: thinks it is {now['kind']} {now['language']}")
        for _ in range(2):
            for level in ("normal", "hard", "easy"):
                await self.chooses(page, "start", level, thumbs, where)
                looks_right(now := await page.evaluate(STATE), f"{where} {now['language']} {level}")
            await self.shot(page, f"start-{device}-{now['language']}")
            await page.locator("#start .language").click()
            await page.wait_for_function("(before) => document.documentElement.lang !== before", arg=now["language"])
            now = await page.evaluate(STATE)
        must(now["language"] == language[:2], f"{where}: the language did not come back")
        await page.locator("#start .language").click()
        await page.wait_for_function("(before) => document.documentElement.lang !== before", arg=now["language"])
        await page.reload()
        await page.wait_for_function("() => globalThis.streamRide?.state")
        must((await page.evaluate(STATE))["language"] != language[:2], f"{where}: forgot the language")
        await self.chooses(page, "start", "normal", thumbs, where)
        await page.reload()
        await page.wait_for_function("() => globalThis.streamRide?.state")
        must(await page.evaluate("() => document.querySelector('#start [aria-checked=true]').dataset.level") == "normal", f"{where}: forgot the level")
        await self.settings(page, "start", thumbs, where)
        await self.shot(page, f"settings-{device}")
        await page.reload()
        await page.wait_for_function("() => globalThis.streamRide?.state")
        kept = [await page.evaluate(DRAWN, ["start", name]) for name in ("drawing", "sound")]
        must(kept[0]["level"] == (5 if thumbs else 6) and not kept[0]["shadows"] and kept[1]["crossed"], f"{where}: forgot graphics or sound, {kept}")
        for name, times in (("drawing", 2), ("sound", 1)):  # Auto and sound again
            for _ in range(times):
                await page.evaluate("(name) => document.querySelector(`#start .${name}`).click()", name)
        if not thumbs:
            await page.keyboard.press("Digit3")
            must(await page.evaluate("() => [streamRide.state, document.querySelector('#start [aria-checked=true]').dataset.level]") == ["start", "hard"], f"{where}: the key 3 does not choose hard")
            await page.keyboard.press("Digit1")
        if device == "laptop":  # a finger on the glass, then the keyboard again
            wire = await page.context.new_cdp_session(page)
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 80, "y": 700}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            await page.wait_for_function("() => document.body.dataset.kind === 'touch'")
            looks_right(await page.evaluate(STATE), f"{where} by finger")
            must((await page.evaluate(STATE))["state"] == "ride", f"{where}: the finger did not start")
            await page.keyboard.press("KeyA")  # other hands take over, and from the first push on they keep it
            await page.wait_for_function("() => document.body.dataset.kind === 'desktop' && document.getElementById('todo').textContent.includes('A')")
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 80, "y": 700}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            await page.evaluate(FRAMES)
            must((await page.evaluate(STATE))["device"] == "keys", f"{where}: a finger took the ride from the keys")
            looks_right(await page.evaluate(STATE), f"{where} by keys")
            await page.reload()
            await page.wait_for_function("() => globalThis.streamRide?.state")
        if thumbs:
            await page.set_viewport_size({"width": height, "height": width})
            await page.wait_for_function("() => getComputedStyle(document.getElementById('sideways')).display !== 'none'")
        await page.context.close()

    async def acts(self, device: str) -> None:
        """Every card, surprise and gift, called up one after the other, in both languages."""
        width, height, thumbs, language = DEVICES[device]
        where = f"acts {device}"
        page = await self.page(where, width, height, f"?bot=road&seed={SEED}", thumbs, language=language)
        await page.wait_for_function("() => streamRide.ride.s > 12")
        for what in ("gift", "film", "coast", "puddle", "rain", "rider"):
            await page.evaluate("""async (what) => { const { bend } = await import("./rules.js"), r = streamRide.ride, goat = r.things.find((t) => t.kind === "goat"); r.act = null; r.rest = 0; r.viewers = 300; r.battery = 2.5; r.crash = null; r.lean = r.leanTo = 0; r.v = 5; r.belly = null;
              if (what === "coast") r.s = 394; if (what === "puddle") r.s = 312; r.x = bend(r.s); r.acts = [{ s: r.s, what }];
              if (what === "film" || what === "rider") { Object.assign(goat, { s: r.s + 9, x: r.x + 1.6, passed: false, runs: 0, fresh: 1 }); r.acts[0].thing = goat; } if (what === "puddle") r.things.push(r.acts[0].thing = { kind: "puddle", s: r.s + 25, x: bend(r.s + 25), fresh: 1, seen: 0, passed: false }); }""", what)
            ready = "streamRide.ride.wet > 1.5" if what == "rain" else "streamRide.ride.rider" if what == "rider" else "true"
            await page.wait_for_function(f"(what) => streamRide.ride.act?.what === what && !document.getElementById('act').hidden && {ready}", arg=what)
            await page.evaluate("() => { streamRide.hold = true; }")
            for _ in range(2):
                await page.evaluate(FRAMES)
                looks_right(await page.evaluate(STATE), f"{where} {what}")
                await page.evaluate("() => document.querySelector('#start .language').click()")  # the card itself keeps its words, the rest changes
            await self.shot(page, f"act-{device}-{what}")
            await page.evaluate("() => { streamRide.hold = false; }")
        await page.context.close()

    async def news(self, device: str, events: str) -> None:
        """E6: every event of the second round while it happens, in both languages, with the bot that brakes, eats and films."""
        width, height, thumbs, language = DEVICES[device]
        where = f"news {device}"
        page = await self.page(where, width, height, f"?bot=both&seed={SEED}", thumbs, language=language)
        await page.wait_for_function("() => streamRide.ride.s > 1")
        for what in events.split():
            self.open[page] = f"{where} {what}"  # so that a page that got stuck says where
            await page.evaluate(CALL, what)
            if what == "scooter":  # still far behind, so nobody films it yet
                await page.wait_for_function("() => streamRide.ride.act?.what === \"scooter\" && !document.getElementById(\"look\").hidden")
            await page.wait_for_function(f"(what) => {{ const r = streamRide.ride, a = r.act; r.viewers = Math.max(r.viewers, 200); if (r.crash) throw new Error('fell'); if (a?.what !== what || document.getElementById('act').hidden || !({NEWS[what]})) return false; streamRide.hold = true; return true; }}", arg=what)
            for _ in range(2):
                await page.evaluate(FRAMES)
                looks_right(await page.evaluate(STATE), f"{where} {what}")
                await page.evaluate("() => document.querySelector('#start .language').click()")
            if what == "toilet":
                must(await page.evaluate("() => document.getElementById('nothing').textContent !== '' && document.getElementById('phone').classList.contains('dark')"), f"{where}: the phone still shows something")
            await self.shot(page, f"act-{device}-{what}")
            await page.evaluate("() => { streamRide.hold = false; }")
        await page.context.close()

    async def card(self) -> None:
        """E7: whole pictures on the graphics card, the browser made to wait for each: every 52 m of a ride, and with every event."""
        where = "card"
        page = await self.page(where, 2560, 1440, f"?bot=both&seed={SEED}&speed=12")
        times, calls, corners = [], [], []
        for metres in range(30, 840, 52):
            await page.wait_for_function("(m) => { if (streamRide.ride.s < m && streamRide.state === 'ride') return false; streamRide.hold = true; return true; }", arg=metres)
            spent, drawn, triangles = await page.evaluate(TIMES)
            times.append(spent)
            calls.append(drawn)
            corners.append(triangles)
            await page.evaluate("() => { streamRide.hold = false; }")
        name = (await page.evaluate(STATE))["renderer"]
        soft = "SwiftShader" in name or "llvmpipe" in name
        print(f"  {where}: a picture takes {sorted(times)[len(times) // 2]:.2f} ms, at most {max(times):.2f} ms, {max(calls)} drawing calls, {max(corners) / 1000:.0f} 000 triangles, 2560 x 1440, {name}{': no card here, so E7 is NOT measured' if soft else ''}", flush=True)
        must(soft or max(times) < 4, f"{where}: a picture takes up to {max(times):.2f} ms")
        must(max(calls) < 300, f"{where}: {max(calls)} drawing calls")
        await page.context.close()

    async def moments(self, seed: int) -> None:
        """F1: what a best moment is named after can be seen on it."""
        where = f"moments {seed}"
        page = await self.page(where, 1280, 720, f"?bot=both&seed={seed}&speed=4", before=PIXELS)
        await page.wait_for_function("() => streamRide.state === \"end\"", timeout=90_000)
        seen = await page.evaluate("() => streamRide.pictures.map((p) => [`${p.kind} +${Math.round(p.brought)}`, p.canvas.seenPart])")  # all of them, since all go into the album
        must(len(seen) >= 3, f"{where}: too few pictures {seen}")
        if any(part == 0 for _, part in seen):  # seen once in many runs, only while everything runs at once: keep what is needed to find the reason
            why = {name: value for name, value in (await page.evaluate("() => globalThis.unseen")).items() if any(part == 0 and shown.split(" +")[0] == name for shown, part in seen)}
            (BUILD / f"unseen-{seed}-{int(time.time())}.json").write_text(json.dumps(why), "utf-8")
            print(f"  {where}: {({name: {key: value for key, value in one.items() if key != 'picture'} for name, one in why.items()})}", flush=True)
        for name, part in seen:
            must(part == "-" or (part or 0) >= 1, f"{where}: {name} is not on its picture, {part} percent of it")
        print(f"  {where}: {', '.join(f'{name} {part}' for name, part in seen)} percent of the picture", flush=True)
        await self.shot(page, f"moments-{seed}")
        album = await page.evaluate(ALBUM)
        must(album["full"] == album["fresh"] == len(seen), f"{where}: {len(seen)} pictures, and the album shows {album | {'pictures': 0}}")
        if seed == SEEDS[0]:  # F5: a reload, a ride in which nothing is filmed, and the pictures are still there
            await page.goto(self.link + "?bot=road")
            await page.wait_for_function("() => globalThis.streamRide?.state === \"ride\"")
            await page.evaluate(EMPTY)
            await page.wait_for_function("() => streamRide.state === \"end\"")
            await page.evaluate(FRAMES)
            again = await page.evaluate(ALBUM)
            must(again["pictures"] == album["pictures"] and again["fresh"] == 0, f"{where}: after a reload the album shows {again | {'pictures': 0}}")
            print(f"  {where}: {again['full']} pictures are there after a reload, {again['size'] // 1000} 000 characters in the store", flush=True)
        await page.context.close()

    async def slow(self) -> None:
        """A slow device draws the picture of the phone every second time only: it must be the same picture."""
        where, sizes = "slow device", []
        page = await self.page(where, 1280, 720, f"?bot=both&seed={SEED}")
        await page.wait_for_function("() => streamRide.ride.s > 20")
        await page.evaluate("() => { streamRide.hold = true; }")
        for half in (False, True):
            await page.evaluate("(half) => { streamRide.quality.half = half; }", half)
            await page.evaluate(FRAMES)
            left, top, right, bottom = (await page.evaluate(STATE))["phone"]
            sizes.append(len(await page.screenshot(path=BUILD / f"slow-{half}.png", clip={"x": left, "y": top, "width": right - left, "height": bottom - top})))
        must(0.8 < sizes[1] / sizes[0] < 1.25, f"{where}: another picture, {sizes} bytes")
        await page.context.close()

    async def fall(self) -> None:
        where = "chromium fall"
        page = await self.page(where, 1280, 720, f"?bot=both&seed={SEED}")
        await page.wait_for_function("() => streamRide.ride.s > 25")
        await page.evaluate("async () => { const { bend } = await import(\"./rules.js\"), r = streamRide.ride; r.act = null; r.acts = []; r.s = 105; r.x = bend(105); r.safe = 0; r.lean = 1.2; }")  # behind the easy start, where balance counts
        await page.wait_for_function("() => streamRide.ride.crash")
        for moment in (0.35, 0.9, 1.4):
            await page.evaluate("(t) => new Promise((done) => { const next = () => { const c = streamRide.ride.crash; if (!c || c.at >= t) { streamRide.hold = true; requestAnimationFrame(() => done()); } else requestAnimationFrame(next); }; next(); })", moment)
            now = await page.evaluate(STATE)
            must(now["down"] and now["falls"] == 1, f"{where}: not down at {moment} s")
            looks_right(now, where)
            await self.shot(page, f"chromium-fall-{moment}")
            await page.evaluate("() => { streamRide.hold = false; }")
        await page.wait_for_function("() => !streamRide.ride.crash")
        must((await page.evaluate("() => document.querySelectorAll(\"#cracks .on\").length")) == 3, f"{where}: the screen did not crack")
        for metres, heard in ((400, True), (426.5, False), (465, False)):  # N8: in the tunnel nobody sees it, not even at its ends
            before = await page.evaluate("async (s) => { const { bend } = await import(\"./rules.js\"), r = streamRide.ride; r.acts = []; r.act = r.crash = r.tape = null; r.nextCheek = 1e9; r.cheek = 0; r.rescued = 1; r.cracks = 0; r.battery = 2.5; r.viewers = 300; for (const o of r.things) o.gone = o.passed = true; r.s = s; r.x = bend(s); r.safe = 0; r.lean = 1.2; r.v = 3; const list = document.getElementById(\"chat\"); list.replaceChildren(); globalThis.lines = 0; (globalThis.counts ??= new MutationObserver((all) => { for (const one of all) globalThis.lines += one.addedNodes.length; })).observe(list, { childList: true }); return r.falls.length; }", metres)
            await page.wait_for_function("(n) => streamRide.ride.falls.length > n && !streamRide.ride.crash && streamRide.ride.tape", arg=before)
            lines, paid = await page.evaluate("() => [globalThis.lines, streamRide.ride.falls.at(-1).s]")
            must((lines > 0) == heard, f"{where}: after a fall at {paid} m the chat says {lines} lines")
        await page.context.close()

    async def fork(self, device: str, n: int) -> None:
        """G3, G6 and L2 on the screen: the card before crossing n, both ways, what is filmed there, and the phone that says why it shows nothing."""
        width, height, thumbs, language = DEVICES[device]
        for bot, way in (("danger", 2), ("both", 1)):
            where = f"fork {n} {device} {way}"
            page = await self.page(where, width, height, f"?bot={bot}&seed={SEED}", thumbs, language=language)
            await page.wait_for_function("() => streamRide.ride.s > 1")
            await page.evaluate(TO_FORK, n)
            start, parts = await page.evaluate("async (n) => { const { FORKS } = await import('./rules.js'); return [FORKS[n].from, FORKS[n].parted.from]; }", n)
            there = ("truck", "r.things.some((o) => o.kind === 'truck' && !o.gone && Math.abs(o.s - r.s) < 9) && r.inPicture === 'truck'"), ("yeti", "r.act?.what === 'yeti' && r.act.at > 2.5 && r.inPicture === 'yeti'"), ("market", f"r.s > {parts + 30} && !r.tape")
            for name, when in (("asks", f"r.s > {start} && r.asked"), ("chosen", f"r.took && r.s > {parts + 4}"), *((there[n],) if way == 2 else ())):
                await page.wait_for_function(f"() => {{ const r = streamRide.ride; if (!({when})) return false; streamRide.hold = true; return true; }}")
                for _ in range(2):
                    await page.evaluate(FRAMES)
                    now = await page.evaluate(STATE)
                    must(now["act"] or name not in ("asks", "chosen"), f"{where}: no card at {name}")
                    looks_right(now, f"{where} {name}")
                    await page.evaluate("() => document.querySelector('#start .language').click()")
                await self.shot(page, f"fork-{n}-{device}-{way}-{name}")
                await page.evaluate("() => { streamRide.hold = false; }")
            must(await page.evaluate("(n) => streamRide.ride.ways[n]", n) == way, f"{where}: came to the other way")
            kept = await page.evaluate("() => globalThis.kept")
            must(len(kept["said"]) > 60 and set(kept["said"]) == {"fork"} and kept["ahead"] >= 4, f"{where}: the card came {kept['ahead']:.1f} s before the roads part, and in its place stood {sorted(set(kept['said']))}")
            must(n > 0 or kept["dare"], f"{where}: no dare was running when the sign came, so nothing was tried")
            if way == 2 and n == 1:
                texts = []
                for state, power in (("r.lean = 0.4; r.dish = 0; r.battery = 2; r.flat = false", True), ("r.lean = 0; r.dish = 0; r.battery = 0", False)):
                    await page.evaluate("() => { streamRide.hold = false; }")
                    await page.wait_for_function(f"(before) => {{ const r = streamRide.ride, text = document.getElementById('nothing').textContent; if (r.crash) throw new Error('fell'); if (text && text !== before) return (streamRide.hold = true); r.s = 563; r.viewers = 200; r.leanTo = 0; {state}; return false; }}", arg="" if power else texts[0])
                    seen = await page.evaluate("() => [document.getElementById('nothing').textContent, document.getElementById('phone').classList.contains('dark'), document.querySelectorAll('#signal .on').length]")
                    must(seen[0] and seen[1] and seen[2] == 0, f"{where}: the phone does not say why it is dark {seen}")
                    looks_right(await page.evaluate(STATE), f"{where} dark")
                    texts.append(seen[0])
                must(texts[0] != texts[1], f"{where}: the same reason for both {texts}")
                await self.shot(page, f"fork-{device}-dark")
            await page.context.close()

    async def tape(self, device: str) -> None:
        """G5 with real hands: the card and the pedal that is next, the phone turned back, half a repair that comes off, and a whole one."""
        width, height, thumbs, language = DEVICES[device]
        where = f"tape {device}"
        page = await self.page(where, width, height, phone=thumbs, language=language)
        wire = await page.context.new_cdp_session(page)

        async def touch(x: float, y: float) -> None:
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

        async def wind(times: int) -> None:
            for _ in range(times):
                side = await page.evaluate("() => Number(document.querySelector('#pedals .next').dataset.side)")
                turns = await page.evaluate("() => streamRide.ride.tape.turns")
                await (touch(width * (0.31 if side > 0 else 0.1), height * 0.8) if thumbs else page.keyboard.press("KeyD" if side > 0 else "KeyA"))
                await page.wait_for_function("([n, side]) => { const t = streamRide.ride.tape; return !t || (t.turns === n + 1 && Number(document.querySelector('#pedals .next').dataset.side) === -side); }", arg=[turns, side])

        async def falls() -> None:
            await page.evaluate("async () => { const { bend } = await import(\"./rules.js\"), r = streamRide.ride; r.lessons = []; r.lesson = null; r.act = null; r.acts = []; r.nextCheek = 1e9; r.rescued = 1; r.battery = 2.5; for (const o of r.things) o.gone = o.passed = true; r.s = Math.max(r.s, 140); r.x = bend(r.s); r.viewers = 300; r.safe = 0; r.v = 5; r.lean = 1.2; r.cracks = 0; }")
            await page.wait_for_function("() => streamRide.ride.crash")
            await page.wait_for_function("() => streamRide.ride.tape && !document.getElementById('act').hidden && document.getElementById('act').className === 'lesson' && document.querySelector('#pedals .next')")

        await (touch(width * 0.6, height * 0.4) if thumbs else page.keyboard.press("KeyA"))
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        await falls()
        await page.wait_for_function("() => Math.abs(streamRide.ride.yaw) > 2.2")  # the phone turns to it by itself (K5)
        must(await page.evaluate("() => Math.abs(streamRide.hands.now.yaw) < 1 && document.getElementById('look').hidden"), f"{where}: the hand had to do it, or an arrow still asks for it")
        looks_right(await page.evaluate(STATE), f"{where} asked for")
        await self.shot(page, f"tape-{device}-asks")
        await wind(3)
        earned = await page.evaluate("() => streamRide.ride.filmed.tape")
        await wind(2)
        await page.wait_for_function("(n) => streamRide.ride.filmed.tape > n", arg=earned)
        await page.evaluate("() => { streamRide.hold = true; }")
        await page.evaluate(FRAMES)
        looks_right(await page.evaluate(STATE), f"{where} winding")
        await self.shot(page, f"tape-{device}-winds")
        await page.evaluate("() => { streamRide.hold = false; }")
        await (touch(width * 0.92, height * 0.82) if thumbs else page.keyboard.press("Space"))
        await page.wait_for_function("() => !streamRide.ride.tape && streamRide.ride.loose > streamRide.ride.s && document.getElementById('voice').dataset.asks !== 'enough'")
        await page.evaluate("() => { const r = streamRide.ride; r.s = r.loose - 0.5; r.v = 3; }")
        await page.wait_for_function("() => streamRide.ride.loose === null && streamRide.ride.repairs[0].off && document.getElementById('act').className === 'lost'")
        await falls()
        await wind(8)
        await page.wait_for_function("() => !streamRide.ride.tape && streamRide.ride.repairs[1]?.whole && document.getElementById('act').className === 'won'")
        looks_right(await page.evaluate(STATE), f"{where} mended")
        await page.wait_for_function("() => Math.abs(streamRide.ride.yaw - streamRide.hands.now.yaw) < 0.05")  # and back to where the hand points
        await self.shot(page, f"tape-{device}-holds")
        await page.context.close()

    async def phones(self, device: str) -> None:
        """G4: real falls break one phone after the other; what each looks like, the dark moment between, the banks, and the rescue."""
        width, height, thumbs, language = DEVICES[device]
        where = f"phones {device}"
        page = await self.page(where, width, height, f"?bot=both&seed={SEED}", thumbs, language=language)
        await page.wait_for_function("() => streamRide.ride.s > 1")
        shown = "() => ({ wide: document.getElementById('phone').getBoundingClientRect().width, spares: document.querySelectorAll('#spares i:not(.gone)').length, cracked: document.querySelectorAll('#cracks .on').length, which: document.getElementById('phone').dataset.phone, dark: document.getElementById('nothing').textContent, card: document.getElementById('ask').textContent, full: [...document.querySelectorAll('#battery i')].map((i) => parseFloat(i.style.getPropertyValue('--full'))) })"
        await page.evaluate("() => { const r = streamRide.ride; r.battery = 2.5; r.rescued = 1; r.acts = []; r.act = null; }")
        await page.evaluate(FRAMES)
        wide = (await page.evaluate(shown))["wide"]
        for fall in range(1, 6):
            await page.evaluate("async () => { const { bend } = await import(\"./rules.js\"), r = streamRide.ride; r.act = null; r.acts = []; r.tape = null; for (const o of r.things) o.gone = o.passed = true; r.s = 140; r.x = bend(140); r.viewers = 300; r.safe = 0; r.v = 5; r.lean = 1.2; }")
            await page.wait_for_function("(n) => streamRide.ride.cracks === n && !streamRide.ride.crash", arg=fall)
            if fall % 2 == 0:  # the old one is gone, the next one is not on yet
                await page.wait_for_function("() => { const r = streamRide.ride; if (r.swap <= 0) throw new Error('no pause between two phones'); if (document.getElementById('nothing').textContent === '') return false; streamRide.hold = true; return true; }")
                await page.evaluate(FRAMES)
                now = await page.evaluate(shown)
                must(now["dark"] and now["card"], f"{where}: nothing says that the phone is broken {now}")
                looks_right(await page.evaluate(STATE), f"{where} between {fall // 2} and {fall // 2 + 1}")
                await page.evaluate("() => { streamRide.hold = false; }")
                await page.wait_for_function("() => streamRide.ride.swap <= 0 && document.getElementById('nothing').textContent === ''")
            await page.evaluate("() => { streamRide.hold = true; }")
            await page.evaluate(FRAMES)
            now = await page.evaluate(shown)
            must(now["which"] == str(fall // 2) and now["spares"] == 2 - fall // 2 and (now["cracked"] > 0) == (fall % 2 == 1), f"{where}: after fall {fall} {now}")
            must(now["wide"] > 1.15 * wide if fall >= 4 else abs(now["wide"] - wide) < 9, f"{where}: phone {fall // 2 + 1} is {now['wide']} wide, the first {wide}")
            looks_right(await page.evaluate(STATE), f"{where} after fall {fall}")
            await self.shot(page, f"phones-{device}-{fall}")
            await page.evaluate("() => { streamRide.hold = false; }")
        await page.evaluate("() => { const r = streamRide.ride; r.rescued = null; r.filmed.goat = 99; r.battery = 0.15; r.act = null; r.acts = []; r.tape = null; r.cracks = 4; }")
        await page.wait_for_function("() => { if (streamRide.ride.rescued === null) return false; streamRide.hold = true; return true; }")
        await page.evaluate(FRAMES)
        now = await page.evaluate(shown)
        must(now["full"][0] == 100 and 0 < now["full"][1] < 40 and now["full"][2] == 0 and now["card"], f"{where}: the rescue {now}")
        looks_right(await page.evaluate(STATE), f"{where} rescue")
        await self.shot(page, f"phones-{device}-rescue")
        await page.evaluate("() => { const r = streamRide.ride; r.battery = 0.00001; r.v = 3; streamRide.hold = false; }")
        await page.wait_for_function("() => streamRide.ride.flat && document.getElementById('phone').classList.contains('dark') && document.getElementById('nothing').textContent !== ''")
        looks_right(await page.evaluate(STATE), f"{where} without power")
        await page.context.close()

    async def keys(self) -> None:
        where = "chromium keys"
        page = await self.page(where, 1280, 720)
        await self.shot(page, "chromium-start")
        await page.mouse.move(640, 360)
        await page.mouse.move(980, 300, steps=4)
        await page.keyboard.press("Tab")
        await page.evaluate(FRAMES)
        must((await page.evaluate(STATE))["state"] == "start", f"{where}: starts without a key")
        await page.keyboard.press("KeyA")
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        for turn in range(8):
            await page.keyboard.press("KeyA" if turn % 2 else "KeyD")
            await page.wait_for_function("(n) => streamRide.log.pushes.length > n", arg=turn)
            await page.wait_for_function("(t) => streamRide.ride.steps > t", arg=await page.evaluate("() => streamRide.ride.steps + 40"))
        await page.keyboard.press("Space")
        await page.wait_for_function("() => streamRide.log.voices === 1 && !document.getElementById('bubble').hidden")
        now = await page.evaluate(STATE)
        must(now["heard"] == 8 and now["s"] > 3 and now["yaw"] > 0.5 , f"{where}: did not ride {now}")
        looks_right(now, where)
        await self.shot(page, "chromium-keys")
        said = "() => document.getElementById('muted').hidden ? '' : document.getElementById('muted').textContent"
        must(await page.evaluate(said) == "", f"{where}: says something about the sound before anybody asked")
        await page.keyboard.down("KeyM")
        await page.keyboard.down("KeyM")  # held down: the browser sends it again and again
        await page.keyboard.up("KeyM")
        off = await page.evaluate(said)
        looks_right(await page.evaluate(STATE), f"{where} without sound")
        await self.shot(page, "chromium-muted")
        await page.keyboard.press("KeyM")
        on = await page.evaluate(said)
        must("Off" in off and "On" in on, f"{where}: M says {off!r}, then {on!r}")
        await page.wait_for_function("() => document.getElementById('muted').hidden")
        await page.keyboard.down("KeyS")
        await page.wait_for_function("() => streamRide.hands.now.brake && document.getElementById('brake').classList.contains('down')")
        await page.keyboard.press("KeyA")  # pedals and aim go on while the brake is held
        await page.mouse.move(700, 300, steps=3)
        await page.wait_for_function("() => streamRide.ride.still > 0 && streamRide.log.pushes.length === 9")
        now = await page.evaluate(STATE)
        must(now["brake"] and now["yaw"] < 0.4 and now["falls"] == 0, f"{where}: the brake shuts out something {now}")
        await page.evaluate("() => dispatchEvent(new Event(\"blur\"))")
        must(not (await page.evaluate(STATE))["brake"], f"{where}: brakes on in a window that is away")
        await page.keyboard.up("KeyS")
        stood = await page.evaluate("() => streamRide.ride.steps")
        await page.evaluate(FRAMES)
        must(await page.evaluate("() => streamRide.ride.steps") == stood, f"{where}: rides on while the window is away")
        await page.keyboard.press("KeyA")
        await page.wait_for_function("(n) => streamRide.ride.steps > n", arg=stood)
        for size in ((2560, 1080), (1024, 768)):
            await page.set_viewport_size({"width": size[0], "height": size[1]})
            await page.wait_for_function("(w) => innerWidth === w && Math.abs(streamRide.frame.x + streamRide.frame.w - w) < 40", arg=size[0])
            looks_right(await page.evaluate(STATE), f"{where} at {size}")
            await self.shot(page, f"chromium-{size[0]}")
        await self.end_and_again(page, where, lambda: page.keyboard.press("Space"))
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === \"end\"")
        await page.evaluate(WAIT)
        await page.keyboard.press("KeyR")
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 3")
        must((await page.evaluate(STATE))["lessons"] == 5, f"{where}: whoever did not learn it is not taught again from the start")
        await page.context.close()

    async def lessons(self, device: str) -> None:
        """G1: the five cards by keys or by thumbs. None goes by itself, in the second ride there is none."""
        width, height, thumbs, language = DEVICES[device]
        where = f"lessons {device}"
        page = await self.page(where, width, height, phone=thumbs, language=language)
        wire = await page.context.new_cdp_session(page)

        async def touch(x: float, y: float, to: float = 0) -> None:
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            if to:
                await wire.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + to, "y": y}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

        async def middle(name: str) -> tuple[float, float]:
            left, top, right, bottom = (await page.evaluate(STATE))[name]
            return (left + right) / 2, (top + bottom) / 2

        async def pedal(side: int) -> None:
            await (touch(width * (0.31 if side else 0.1), height * 0.8) if thumbs else page.keyboard.press("KeyD" if side else "KeyA"))

        async def shout() -> None:
            await (touch(*await middle("voice")) if thumbs else page.keyboard.press("Space"))

        async def waits(lesson: str) -> None:
            """The card is there, and still there a second of the ride later."""
            await page.wait_for_function("(what) => streamRide.ride.lesson?.what === what && document.getElementById('act').className === 'lesson' && !document.getElementById('act').hidden", arg=lesson)
            steps = await page.evaluate("() => streamRide.ride.steps")
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 120", arg=steps)
            now = await page.evaluate(STATE)
            must(now["lesson"] == lesson and now["viewers"] >= 100, f"{where}: {lesson} went by itself {now}")
            looks_right(now, f"{where} {lesson}")
            await self.shot(page, f"lesson-{device}-{lesson}")

        await (touch(width * 0.6, height * 0.4) if thumbs else page.keyboard.press("KeyX"))
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        await waits("pedal")
        for side in (-1, 1, -1):  # V3: both take turns until somebody pushes one
            await page.wait_for_function(LIT, arg=side)
            if side > -1:
                await page.evaluate("() => { document.getElementById('act').style.visibility = 'hidden'; }")
                await self.shot(page, f"next-{device}")
                await page.evaluate("() => { document.getElementById('act').style.visibility = ''; }")
        for turn in range(12):
            await pedal(turn % 2)
            await page.wait_for_function(f"(side) => streamRide.ride.lesson?.what !== 'pedal' || ({LIT})(side)", arg=-1 if turn % 2 else 1)
            steps = await page.evaluate("() => streamRide.ride.steps")
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 30", arg=steps)
        await waits("aim")
        must(await page.locator("#pedals .next").count() == 0, f"{where}: a pedal is still lit after pedalling was learnt")
        await page.wait_for_function("() => !document.getElementById('look').hidden && document.getElementById('look').dataset.way === 'left'")  # the goat has come over, and the arrow points to it
        await self.shot(page, f"lesson-{device}-aim")
        for _ in range(2 if thumbs else 1):
            await (touch(width * 0.8, height * 0.62, -48) if thumbs else page.mouse.move(width * 0.3, height * 0.55, steps=3))
        await page.wait_for_function("() => parseFloat(document.getElementById('held').style.width) >= 50")  # the bar fills
        first = await page.locator("#ask").text_content()
        await page.wait_for_function("() => streamRide.ride.lesson?.what === 'aim' && streamRide.ride.lesson.side > 0")  # N3: and now on the other side
        await page.wait_for_function("(text) => document.getElementById('ask').textContent !== text", arg=first)
        await page.wait_for_function("() => document.getElementById('look').dataset.way === 'right' && !document.getElementById('look').hidden && Math.abs(streamRide.ride.things[0].x - streamRide.ride.x - 3.4) < 0.6")
        await self.shot(page, f"lesson-{device}-other")
        must((await page.evaluate(STATE))["lesson"] == "aim", f"{where}: one side was enough")
        for _ in range(4 if thumbs else 1):
            await (touch(width * 0.72, height * 0.62, 48) if thumbs else page.mouse.move(width * 0.7, height * 0.55, steps=3))
        await page.wait_for_function("() => streamRide.ride.lesson?.held > 0.5")
        looks_right(await page.evaluate(STATE), f"{where} other side")
        await self.shot(page, f"lesson-{device}-other-held")
        await waits("thanks")
        await shout()
        await waits("brake")
        if thumbs:
            x, y = await middle("squeeze")
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        else:
            await page.keyboard.down("KeyS")
        await page.wait_for_function("() => streamRide.ride.lesson?.what !== 'brake'")
        await (wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}) if thumbs else page.keyboard.up("KeyS"))
        await waits("scream")
        await shout()
        await page.wait_for_function("() => streamRide.ride.lessons.length === 0 && Object.keys(streamRide.log.learnt).length === 5")
        await page.reload()
        await page.wait_for_function("() => globalThis.streamRide?.state")
        looks_right(await page.evaluate(STATE), f"{where} start, taught")
        must(await page.evaluate("() => document.getElementById('help').textContent !== ''"), f"{where}: the keys are not named to whoever has learnt them")
        await self.shot(page, f"start-{device}-taught")
        await (touch(width * 0.6, height * 0.4) if thumbs else page.mouse.click(width / 2, 90))
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        must((await page.evaluate(STATE))["lessons"] == 0, f"{where}: teaches twice")
        await page.reload()  # N4: unless somebody asks for it
        await page.wait_for_function("() => globalThis.streamRide?.state")
        await self.chooses(page, "start", "hard", thumbs, where)
        await (page.locator("#teach").tap() if thumbs else page.locator("#teach").click())
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        again = await page.evaluate("() => [streamRide.ride.lessons.length, streamRide.ride.level, localStorage.getItem('stream-ride.taught'), document.activeElement === document.body]")
        must(again == [5, "hard", "yes", True], f"{where}: asked to be taught once more, and the ride is {again}")
        await page.wait_for_function("() => streamRide.ride.lesson?.what === 'pedal'")
        await pedal(0)  # the log names the device that did something
        await page.evaluate("() => { streamRide.ride.lessons = []; streamRide.ride.lesson = null; }")
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === \"end\"")
        await page.evaluate(WAIT)
        await page.evaluate("() => document.getElementById('again').click()")
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 2")
        must((await page.evaluate(STATE))["lessons"] == 0, f"{where}: the next ride teaches again")
        await page.context.close()

    async def flags(self, means: str) -> None:
        """K4: from each of the four flags a new stream, and from the start if one wants."""
        width, height, thumbs, language = DEVICES["phone-small" if means == "thumbs" else "pc"]
        where = f"flags {means}"
        page = await self.page(where, width, height, phone=thumbs, before=PAD if means == "pad" else "", language=language)
        wire = await page.context.new_cdp_session(page)

        async def tap(name: str) -> None:
            left, top, right, bottom = await page.evaluate("(id) => { const b = document.getElementById(id).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }", name)
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": (left + right) / 2, "y": (top + bottom) / 2, "id": 7}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

        async def button(number: int) -> None:
            await page.evaluate("(n) => { testPad.buttons[n] = { pressed: true, value: 1 }; window.pressedAt = performance.now(); }", number)
            await page.evaluate(FRAMES)
            await page.evaluate("(n) => { testPad.buttons[n] = { pressed: false, value: 0 }; }", number)

        await page.evaluate(f"() => {{ {PRESSED} }}")
        await {"keys": lambda: page.keyboard.press("KeyA"), "thumbs": lambda: tap("start"), "pad": lambda: button(6)}[means]()
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        road = await page.evaluate("() => streamRide.ride.seed")
        flags = await page.evaluate("async () => (await import('./rules.js')).FLAGS")
        for n, flag in enumerate(flags, 1):
            await page.evaluate(TO_FLAG, [n, flag])
            await page.wait_for_function("(n) => streamRide.ride.flag === n && streamRide.ride.saved && !document.getElementById('act').hidden", arg=n)
            looks_right(await page.evaluate(STATE), f"{where} {n}")
            if n == 2:
                await self.shot(page, f"flag-{means}")
            await page.evaluate(EMPTY)
            await page.wait_for_function("() => streamRide.state === \"end\"")
            looks_right(await page.evaluate(STATE), f"{where} {n} at the end")
            ready = await page.evaluate("() => { const b = document.getElementById('goOn'); return [document.activeElement === b, b.hidden, b.textContent]; }")
            must(ready[:2] == [True, False] and str(flag) in ready[2], f"{where} {n}: the button for a new stream is {ready}")
            await page.evaluate(WAIT)
            await {"keys": lambda: page.keyboard.press("Space"), "thumbs": lambda: tap("goOn"), "pad": lambda: button(0)}[means]()
            took = await (await page.wait_for_function(f"(n) => {RIDES_AGAIN}", arg=n + 1)).json_value()
            came_back(await page.evaluate(BACK), took, f"{where} {n}", n, flag, road)
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === \"end\"")
        await self.both_languages(page, f"flag-{means}-end")
        told = await page.evaluate("() => ['table', 'rides', 'numbers'].map((id) => document.getElementById(id).textContent)")
        lines = await page.locator("#table li").count()
        must(await page.evaluate("() => [...document.querySelectorAll('#table span')].every((e) => e.scrollWidth <= e.clientWidth)"), f"{where}: a number in the list runs into the next one")
        must(lines == 1 and "(+4)" in told[0] and "1" in told[1] and "4" in told[2], f"{where}: one ride with four new streams is told as {lines} {told}")
        await page.evaluate(WAIT)
        await {"keys": lambda: page.keyboard.press("KeyR"), "thumbs": lambda: tap("again"), "pad": lambda: page.locator("#again").click()}[means]()
        await page.wait_for_function("(n) => streamRide.state === 'ride' && streamRide.log.ride === n", arg=len(flags) + 2)
        now = await page.evaluate("() => { const r = streamRide.ride; return [r.seed, r.again, r.flag, r.s < 5, r.saved, r.falls.length]; }")
        must(now == [road, 0, 0, True, None, 0], f"{where}: from the start is {now}")
        await page.context.close()

    async def end_and_again(self, page, where: str, press) -> None:
        async with page.expect_response(lambda r: r.url.endswith("/log")) as written:
            await page.evaluate(EMPTY)
        must((await written.value).status == 200, f"{where}: the log was not written")
        await page.wait_for_function("() => streamRide.state === \"end\"")
        now = await page.evaluate(STATE)
        left, top, right, bottom = now["again"]
        must(left >= 0 and top >= 0 and right <= now["inner"][0] and bottom <= now["inner"][1], f"{where}: the button is outside {now['again']}")
        looks_right(now, f"{where} at the end")
        must((await page.evaluate("() => document.querySelectorAll('#table li.now').length")) == 1, f"{where}: the score is not in the table")
        await self.shot(page, where.replace(" ", "-") + "-end")
        road = await page.evaluate("() => streamRide.ride.seed")
        await page.evaluate(WAIT)
        await press()
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 2")
        must(await page.evaluate("() => streamRide.ride.seed") == road, f"{where}: that was to be the same road again")

    async def thumbs(self, width: int, height: int) -> None:
        where = f"chromium thumbs {width}"
        page = await self.page(where, width, height, phone=True)
        wire = await page.context.new_cdp_session(page)
        await self.shot(page, f"chromium-start-{width}")
        aim, left, right = {"x": width * 0.6, "y": height * 0.7, "id": 1}, {"x": width * 0.1, "y": height * 0.8, "id": 2}, {"x": width * 0.31, "y": height * 0.8, "id": 2}

        async def touch(kind: str, *points: dict) -> None:
            await wire.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": list(points)})

        box = (await page.evaluate(STATE))["voice"]
        shout = {"x": (box[0] + box[2]) / 2, "y": (box[1] + box[3]) / 2, "id": 6}
        box = (await page.evaluate(STATE))["squeeze"]
        squeeze = {"x": (box[0] + box[2]) / 2, "y": (box[1] + box[3]) / 2, "id": 7}
        await touch("touchStart", aim)
        await touch("touchEnd")
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        await touch("touchStart", aim)
        await touch("touchMove", aim | {"x": aim["x"] - 40})
        aim["x"] -= 40
        for turn in range(12):  # the aiming thumb stays down and moves while the other one pedals
            steps = await page.evaluate("() => streamRide.ride.steps")
            await touch("touchStart", aim, left if turn % 2 else right)
            aim["x"] += 12
            await touch("touchMove", aim, left if turn % 2 else right)
            await touch("touchEnd", left if turn % 2 else right)  # the finger that lifts, not the one that stays
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 40 || streamRide.state !== \"ride\"", arg=steps)
        now = await page.evaluate(STATE)
        must(now["state"] == "ride" and now["device"] == "touch" and now["heard"] == 12 and now["s"] > 3, f"{where}: did not ride {now}")
        must(now["yaw"] > 0.3, f"{where}: the aim did not follow the thumb while the other pedalled, {now['yaw']}")
        looks_right(now, where)
        await self.shot(page, f"chromium-thumbs-{width}")
        await touch("touchStart", aim, squeeze)  # three fingers: one aims, one brakes, one pedals
        await page.wait_for_function("() => streamRide.hands.now.brake")
        await touch("touchStart", aim, squeeze, left)
        aim["x"] -= 30
        await touch("touchMove", aim, squeeze, left)
        await touch("touchEnd", left)
        await page.wait_for_function("() => streamRide.ride.still > 0 && streamRide.log.pushes.length === 13")
        must((await page.evaluate(STATE))["yaw"] < now["yaw"] - 0.1, f"{where}: the aim stands still while the brake is held")
        await touch("touchEnd", squeeze)
        await page.wait_for_function("() => !streamRide.hands.now.brake")
        await touch("touchEnd")
        await touch("touchStart", shout)
        await touch("touchEnd")
        await page.wait_for_function("() => streamRide.log.voices === 1")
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

    async def beside(self, device: str) -> None:
        """G8: the end screen of a copy with everything beside it, in both languages: links that lead somewhere, and a text to the team that no key and no finger of the game reaches."""
        width, height, thumbs, language = DEVICES[device]
        where = f"beside {device}"
        with tempfile.TemporaryDirectory(prefix="beside", dir=BUILD) as top, serving(Path(top)) as server:
            for_site.build(Path(top) / PLACE, for_site.SITE | {"CODE": "../../code.html"})
            for name in ("index.html", "news.html", "code.html", *(f"extra/open-games/{part}{page}.html" for part in ("", "ko/") for page in ("index", "example-stream-ride"))):
                file = Path(top) / "streams" / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(f"<!doctype html><link rel=icon href=data:,><title>{name}</title>", "utf-8")
            visit = Chromium(self.browser, f"http://127.0.0.1:{server.server_address[1]}/{PLACE}/")
            page = await visit.page(where, width, height, before=FULL, phone=thumbs, language=language)
            await page.context.add_cookies([{"name": "who", "value": "somebody", "url": visit.link}])
            press = (lambda name: page.locator(name).tap()) if thumbs else (lambda name: page.locator(name).click())

            async def ends(ride: int) -> None:
                await page.wait_for_function("(n) => streamRide.state === 'ride' && streamRide.log.ride === n", arg=ride)
                await page.evaluate(EMPTY)
                await page.wait_for_function("() => streamRide.state === 'end' && !document.getElementById('feedback').hidden")

            for _ in range(2):  # V2: the way out of the start screen
                now = await page.evaluate(STATE)
                looks_right(now, f"{where} start {now['language']}")
                await self.shot(page, f"beside-{device}-start-{now['language']}")
                await press("#start .language")
            await self.leads(page, "#out", press, where, not thumbs)
            must((await page.evaluate(STATE))["state"] == "start", f"{where}: a link started a ride")
            must(server.asked == [], f"{where}: asked before the end {server.asked}")
            if thumbs:
                await page.touchscreen.tap(width * 0.95, height * 0.5)  # beside the words, where no link stands
            else:
                await page.keyboard.press("KeyA")
            await ends(1)
            must(server.asked == ["proof"], f"{where}: at the end it asked {server.asked}")
            await self.both_languages(page, f"{where.replace(' ', '-')}-end")
            for name in ("news", "made", "wiki", "source"):
                async with page.context.expect_page() as opened:
                    await press(f"#{name}")
                other = await opened.value
                await other.wait_for_load_state()
                file = {"news": "news", "source": "code", "made": f"extra/open-games/{'ko/' if language == 'ko-KR' else ''}example-stream-ride", "wiki": f"extra/open-games/{'ko/' if language == 'ko-KR' else ''}index"}[name]
                must(await other.title() == f"{file}.html", f"{where}: {name} leads to {other.url}")
                await other.close()
            await page.evaluate(WAIT)
            await press("#feedback")
            await page.evaluate(FRAMES)
            looks_right(await page.evaluate(STATE), f"{where} feedback")
            must(server.asked == ["proof"] and server.texts == [], f"{where}: sent before anybody wrote {server.asked}")
            await press("#send")
            await page.wait_for_function("(old) => document.getElementById('answer').textContent !== old", arg="")
            nothing = await page.locator("#answer").text_content()
            loud = await page.evaluate(DRAWN, ["end", "sound"])
            wrote = "A sad mad goat DAMNS me, and Space  too."
            await press("#letter")
            await page.keyboard.type(wrote)
            for key in ("ArrowLeft", "End", "Enter", "KeyN"):
                await page.keyboard.press(key)
            await page.evaluate("() => { streamRide.hands.now.onStart(); streamRide.hands.now.onOther(); }")  # a gamepad beside the box
            await page.evaluate(FRAMES)
            now = await page.evaluate(STATE)
            must(now["state"] == "end" and now["ride"] == 1, f"{where}: a letter started a ride {now['state']} {now['ride']}")
            must(await page.evaluate(DRAWN, ["end", "sound"]) == loud, f"{where}: an m in a letter turned the sound off")
            wrote += "\nn"
            must(await page.locator("#letter").input_value() == wrote, f"{where}: the box holds {await page.locator('#letter').input_value()!r}")
            for mode in ("full", "many", "gone"):
                server.mode = mode
                before = await page.locator("#answer").text_content()
                await press("#send")
                await page.wait_for_function("() => !document.getElementById('send').disabled && document.getElementById('answer').textContent !== ''")
                must(await page.locator("#letter").input_value() == wrote and server.texts == [], f"{where}: the text is lost after {mode}")
                must(await page.locator("#answer").text_content() != nothing, f"{where}: says {before} after {mode}")
                looks_right(await page.evaluate(STATE), f"{where} feedback {mode}")
            await self.shot(page, f"beside-{device}-box")
            server.mode, server.asked = "late", []  # the hour changed: refused once, then taken
            await press("#send")
            await page.wait_for_function("() => document.getElementById('box').hidden")
            seed = await page.evaluate("() => streamRide.ride.seed")
            must(server.texts == [{"text": wrote, "page": f"extra/stream-ride/?seed={seed}", "website": ""}], f"{where}: the program got {server.texts}")
            must(server.asked == ["proof", "feedback", "proof", "feedback"] and not server.cookies, f"{where}: {server.asked}, with a name {server.cookies}")
            must(await page.locator("#feedback").is_disabled(), f"{where}: the same text can be sent twice")
            await self.shot(page, f"beside-{device}-sent")
            await press("#again")
            await ends(2)
            must(server.asked == ["proof", "feedback", "proof", "feedback"] and await page.locator("#feedback").is_enabled(), f"{where}: the second end asked again {server.asked}")
            await page.context.close()

    async def leads(self, page, within: str, press, where: str, keys: bool) -> None:
        """V2: back to the site, the code and the licence, each of them pressed, and once by Enter."""
        for name, title in (("code.html", "code.html"), ("LICENSE.txt", "")):
            for by_key in (False, True) if keys else (False,):
                async with page.context.expect_page() as opened:
                    if by_key:
                        await page.locator(f"{within} a[href*='{name}']").focus()
                        await page.keyboard.press("Enter")
                    else:
                        await press(f"{within} a[href*='{name}']")
                other = await opened.value
                await other.wait_for_load_state()
                must(other.url.endswith(name) and await other.title() == title and (title or "GNU GENERAL PUBLIC LICENSE" in await other.locator("body").text_content()), f"{where}: {name} leads to {other.url}")
                await other.close()
        here = page.url
        await press(f"{within} a[href='../../index.html']")
        await page.wait_for_url("**/streams/index.html")
        must(await page.title() == "index.html", f"{where}: the way back leads to {page.url}")
        await page.goto(here)
        await page.wait_for_function("() => globalThis.streamRide?.state || !document.getElementById('trouble').hidden")

    async def trouble(self, kind: str, device: str) -> None:
        """V1, V2: no 3D graphics (this browser was started without), a lost graphics card, any other fault: a sentence in the language of the page, nothing of a stack, and a way out."""
        width, height, thumbs, _ = DEVICES[device]
        with tempfile.TemporaryDirectory(prefix="trouble", dir=BUILD) as top, serving(Path(top), "none") as server:
            for_site.build(Path(top) / PLACE, for_site.SITE | {"CODE": "../../code.html"})
            for name in ("index.html", "code.html"):
                (Path(top) / "streams" / name).write_text(f"<!doctype html><link rel=icon href=data:,><title>{name}</title>", "utf-8")
            for language in ("en-US", "ko-KR"):
                where = f"trouble {kind} {device} {language[:2]}"
                context = await self.browser.new_context(viewport={"width": width, "height": height}, has_touch=thumbs, is_mobile=thumbs, device_scale_factor=2 if thumbs else 1, locale=language)
                page = await context.new_page()
                page.set_default_timeout(30_000)
                self.open[page] = where
                page.on("close", lambda p: self.open.pop(p, None))
                press = (lambda name, page=page: page.locator(name).tap()) if thumbs else (lambda name, page=page: page.locator(name).click())

                async def fails(page=page) -> None:
                    if kind != "no3d":
                        await page.wait_for_function("() => globalThis.streamRide?.state")
                        await page.evaluate("() => streamRide.renderer.forceContextLoss()" if kind == "lost" else "() => { setTimeout(() => { throw new Error('made up by a test'); }); setTimeout(() => { throw new Error('the second one'); }); }")
                    await page.wait_for_function("() => !document.getElementById('trouble').hidden")

                await page.goto(f"http://127.0.0.1:{server.server_address[1]}/{PLACE}/")
                await fails()
                say = await page.evaluate("async ([kind, file]) => { const { words } = await import(file); return [...words.trouble[kind], words.trouble.report, words.retry, words.home, words.source, words.licence]; }", [kind, f"./words{'.ko' if language == 'ko-KR' else ''}.js"])
                seen = await page.evaluate("() => { const box = document.getElementById('trouble'); return { text: box.innerText, lang: document.documentElement.lang, fits: box.scrollHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth, links: box.querySelectorAll('a').length, over: document.elementFromPoint(innerWidth / 2, 9) === box }; }")
                must(seen["text"].split() == " ".join(say).split() or sorted(seen["text"].split()) == sorted(" ".join(say).split()), f"{where}: it says {seen['text']!r}")
                must(seen["lang"] == language[:2] and seen["fits"] and seen["links"] == 4 and seen["over"], f"{where}: {seen}")
                await self.shot(page, where.replace(" ", "-"))
                await press("#trouble summary")
                stack = await page.locator("#trouble pre").inner_text()
                must({"no3d": "WebGL", "lost": "webglcontextlost", "other": "made up by a test"}[kind] in stack, f"{where}: for a report there is {stack[:200]!r}")
                await self.shot(page, where.replace(" ", "-") + "-open")
                await self.leads(page, "#trouble", press, where, False)
                await fails()
                await press("#trouble a >> nth=0")
                await page.wait_for_function("() => document.getElementById('trouble').hidden === false" if kind == "no3d" else "() => globalThis.streamRide?.state === 'start' && document.getElementById('trouble').hidden")
                await context.close()

    async def zoom(self, device: str) -> None:
        """V4: two fingers enlarge the start, the end and an error, and start nothing. The ride has its normal size, and keeps it."""
        width, height, _, language = DEVICES[device]
        where = f"zoom {device}"
        page = await self.page(where, width, height, phone=True, language=language)
        wire = await page.context.new_cdp_session(page)
        scale = "() => visualViewport.scale"

        async def pinch(state: str, enlarges: bool) -> None:
            for far in (40, 40, *range(50, 120, 10)):  # one finger, two, then apart; the gesture that DevTools can make by itself enlarges no page at all
                fingers = [{"x": width * 0.5 + side * far, "y": height * 0.5, "id": n} for n, side in enumerate((-1, 1))]
                await wire.send("Input.dispatchTouchEvent", {"type": "touchStart" if far == 40 else "touchMove", "touchPoints": fingers})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            await page.evaluate(FRAMES)
            now = await page.evaluate("() => [document.body.dataset.state, visualViewport.scale]")
            must(now[0] == state and (now[1] > 1.5 if enlarges else now[1] == 1), f"{where}: two fingers at {state}, and now it is {now}")

        async def whole() -> bool:
            return await page.evaluate("() => document.fullscreenElement !== null")

        async def tap(x: float, y: float, to: float = 0) -> None:
            await wire.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            for n in range(1, 5 if to else 1):
                await wire.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + to * n / 4, "y": y}]})
            await wire.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

        async def normal(ride: int) -> None:
            await page.wait_for_function("(n) => streamRide.state === 'ride' && streamRide.log.ride === n && visualViewport.scale === 1", arg=ride)
            await page.evaluate(FRAMES)
            looks_right(await page.evaluate(STATE), f"{where} ride {ride}")

        await tap(width * 0.5, height * 0.5, 60)
        await page.evaluate(FRAMES)
        must((await page.evaluate(STATE))["state"] == "start", f"{where}: a swipe started a ride")
        await pinch("start", True)
        await self.shot(page, f"zoom-{device}-start")
        await tap(width * 0.5, height * 0.5)
        await normal(1)
        await page.wait_for_function("() => document.fullscreenElement")
        await pinch("ride", False)
        must(await whole(), f"{where}: two fingers left the whole glass during the ride")
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === 'end'")
        await page.evaluate(WAIT)
        for _ in range(2):  # two quick taps enlarge an ordinary page
            await tap(width * 0.5, height * 0.06)
        await page.evaluate(FRAMES)
        must(await page.evaluate(scale) == 1, f"{where}: a double tap enlarged the end")
        must(await whole(), f"{where}: the end has not the whole glass, so this test proves less than it says")
        await pinch("end", True)  # Chrome enlarges nothing on the whole glass, so it is left first
        must(not await whole(), f"{where}: still the whole glass")
        await self.shot(page, f"zoom-{device}-end")
        await page.evaluate("() => document.getElementById('again').click()")
        await normal(2)
        await page.evaluate("() => dispatchEvent(new ErrorEvent('error', { message: 'made up by a test' }))")
        await page.wait_for_function("() => !document.getElementById('trouble').hidden")
        await pinch("trouble", True)
        await page.reload()
        await page.wait_for_function("() => globalThis.streamRide?.state")
        await page.set_viewport_size({"width": height, "height": width})  # upright: a tap asks for the whole glass, which turns the phone
        await page.wait_for_function("() => getComputedStyle(document.getElementById('sideways')).display !== 'none'")
        await tap(height * 0.5, width * 0.5)
        await page.wait_for_function("() => document.fullscreenElement")
        must((await page.evaluate(STATE))["state"] == "start", f"{where}: a ride began on an upright phone")
        await page.context.close()

    async def site(self) -> None:
        """C7: a whole visit to the finished folder, where no program takes a text."""
        where, asked = "site", []
        with tempfile.TemporaryDirectory(prefix="site", dir=BUILD) as top:
            made = for_site.build(Path(top) / PLACE)
            must(not [f for f in made if "bots" in f.name or f.suffix == ".py"], f"{where}: a bot or a script is in the folder")
            with serving(Path(top), "none") as server:
                visit = Chromium(self.browser, f"http://127.0.0.1:{server.server_address[1]}/{PLACE}/")
                page = await visit.page(where, 1280, 720, "index.html?bot=both", before="() => { globalThis.blocked = []; addEventListener('securitypolicyviolation', (e) => blocked.push(e.violatedDirective + ' ' + e.blockedURI)); }")
                page.on("request", lambda request: asked.append((request.method, request.url)))
                must((await page.evaluate(STATE))["state"] == "start", f"{where}: a bot rides")
                for ride in (1, 2):
                    if ride == 1:
                        await page.keyboard.press("KeyA")
                    else:
                        await page.evaluate(FRAMES)
                        await page.locator("#again").click(delay=400)
                    await page.wait_for_function("(n) => streamRide.state === 'ride' && streamRide.log.ride === n && streamRide.ride.steps > 60", arg=ride)
                    await page.evaluate(EMPTY)
                    await page.wait_for_function("() => streamRide.state === 'end'")
                await page.evaluate(FRAMES)
                told = await page.evaluate("() => [document.querySelectorAll('#table li').length, document.getElementById('rides').textContent, document.getElementById('how').textContent]")
                must(told[0] == 2 and "2" in told[1] and "server" not in told[2], f"{where}: the end screen says {told}")
                must(asked == [("GET", f"http://127.0.0.1:{server.server_address[1]}/streams/send/proof")], f"{where}: beside the one question for the program it asked or sent {asked}")
                must(await page.evaluate("() => document.getElementById('feedback').hidden && !document.getElementById('wiki').hidden"), f"{where}: a button without a program, or no way to the wiki")
                must(await page.locator("#source").get_attribute("href") == for_site.CODE, f"{where}: the end does not lead to the code")
                must(await page.evaluate("() => blocked") == [], f"{where}: blocked {await page.evaluate('() => blocked')}")
                await self.shot(page, "site-end")
                print(f"  {where}: {len(made)} files, two rides, nothing sent", flush=True)
                await page.context.close()

    async def pages(self) -> None:
        """What GitHub Pages shows: the short address opens the game, and it asks no program for anything."""
        with tempfile.TemporaryDirectory(prefix="pages", dir=BUILD) as top, serving(Path(top), "none") as server:
            (out := Path(top) / "stream_ride").mkdir()
            pages.build(out, None)
            visit = Chromium(self.browser, f"http://127.0.0.1:{server.server_address[1]}/stream_ride/")
            page = await visit.page("pages", 1280, 720, before=FULL)
            must(page.url == f"{visit.link}stream-ride/", f"pages: the short address ends at {page.url}")
            await page.keyboard.press("KeyA")
            await page.wait_for_function("() => streamRide.state === 'ride' && streamRide.ride.steps > 60")
            await page.evaluate(EMPTY)
            await page.wait_for_function("() => streamRide.state === 'end'")
            await page.evaluate(FRAMES)
            shown = await page.evaluate("() => Object.fromEntries(['news', 'made', 'wiki', 'source', 'feedback'].map((id) => [id, document.getElementById(id).hidden ? '' : document.getElementById(id).href ?? 'a button']))")
            must(shown == {"news": pages.BESIDE["NEWS"], "made": "", "wiki": "", "source": for_site.CODE, "feedback": "a button"}, f"pages: the end leads to {shown}")
            must(server.asked == [], f"pages: it asked for a program {server.asked}")
            await page.context.route("https://github.com/**", lambda route: route.fulfill(status=200, content_type="text/html", body="<!doctype html><title>a form</title>"))  # N1: nothing leaves this computer
            async with page.context.expect_page() as opened:
                await page.locator("#feedback").click()
            form = await opened.value
            await form.wait_for_load_state()
            must(form.url == pages.BESIDE["FORM"] and await page.evaluate("() => document.getElementById('box').hidden"), f"pages: the button for feedback leads to {form.url}")
            await form.close()
            await self.shot(page, "pages-end")
            await page.context.close()

    async def pad(self) -> None:
        where = "chromium gamepad"
        page = await self.page(where, 1280, 720, before=PAD)

        async def push(button: int) -> None:
            await page.evaluate("(b) => new Promise((done) => { testPad.buttons[b] = { pressed: true, value: 1 }; requestAnimationFrame(() => requestAnimationFrame(() => { testPad.buttons[b] = { pressed: false, value: 0 }; requestAnimationFrame(() => requestAnimationFrame(done)); })); })", button)

        await push(4)
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        await page.evaluate("() => { testPad.axes[1] = 0.9; }")
        await page.wait_for_function("() => streamRide.hands.now.brake")
        await page.evaluate("() => { testPad.axes[1] = 0; }")
        await page.wait_for_function("() => !streamRide.hands.now.brake")
        await page.evaluate("() => { testPad.axes[2] = -0.7; testPad.axes[3] = -0.3; }")
        await page.wait_for_function("() => streamRide.state === \"ride\"")
        for turn in range(6):
            steps = await page.evaluate("() => streamRide.ride.steps")
            await push(7 if turn % 2 else 6)
            await page.wait_for_function("(n) => streamRide.ride.steps > n + 40", arg=steps)
        await push(11)
        await page.wait_for_function("() => streamRide.log.voices === 1")
        now = await page.evaluate(STATE)
        must(now["device"] == "gamepad" and now["heard"] == 6 and now["yaw"] < -0.5 and now["pitch"] > 0.05, f"{where}: did not ride {now}")
        await page.evaluate("() => { testPad.axes[1] = 0.9; testPad.axes[2] = 0.6; }")
        await push(5)
        await page.wait_for_function("() => streamRide.ride.still > 0 && streamRide.log.pushes.length === 7")
        must((await page.evaluate(STATE))["yaw"] > 0.4, f"{where}: the aim stands still while the brake is held")
        await page.evaluate("() => { testPad.axes[1] = 0; testPad.buttons[13] = { pressed: true, value: 1 }; }")  # the lower arrow does the same
        await page.evaluate(FRAMES)
        must((await page.evaluate(STATE))["brake"], f"{where}: the lower arrow does not brake")
        await page.evaluate("() => { testPad.buttons[13] = { pressed: false, value: 0 }; }")
        await self.end_and_again(page, where, lambda: push(0))
        road = await page.evaluate("() => streamRide.ride.seed")
        await page.evaluate(EMPTY)
        await page.wait_for_function("() => streamRide.state === \"end\"")
        await page.evaluate(WAIT)
        await push(3)
        await page.wait_for_function("() => streamRide.state === \"ride\" && streamRide.log.ride === 3")
        must(await page.evaluate("() => streamRide.ride.seed") != road, f"{where}: the upper button was to bring another road")
        await page.context.close()

    async def roads(self, device: str) -> None:
        """G7: today's road whatever the device had before, the same again, another, back to today's, and a link for a friend."""
        width, height, thumbs, language = DEVICES[device]
        where, before = f"roads {device}", int(time.time() // 86400)
        page = await self.page(where, width, height, "?bot=road", thumbs, before=FULL, language=language)
        if device == "pc":
            node = await asyncio.to_thread(subprocess.run, ["node", "--input-type=module", "-e", f"import * as R from {json.dumps((HERE / 'rules.js').as_uri())}; process.stdout.write(({ROADS})(R));"], capture_output=True, text=True, check=True)
            must(await page.evaluate(f"async () => ({ROADS})(await import('./rules.js'))") == node.stdout, f"{where}: other roads than in Node")

        async def rides(n: int) -> tuple[int, str]:
            await page.wait_for_function("(n) => streamRide.state === 'ride' && streamRide.log.ride === n", arg=n)
            return await page.evaluate("() => streamRide.ride.seed"), await page.evaluate("async () => { const { newRide } = await import('./rules.js'); return JSON.stringify(newRide(streamRide.ride.seed).drawn); }")

        async def ends() -> list[str]:
            await page.evaluate(EMPTY)
            await page.wait_for_function("() => streamRide.state === 'end'")
            await page.evaluate(FRAMES)
            looks_right(await page.evaluate(STATE), f"{where} at the end")
            await page.evaluate(WAIT)
            return await page.evaluate("() => [document.getElementById('road').textContent, document.getElementById('today').hidden]")

        press = (lambda name: page.locator(name).tap()) if thumbs else (lambda name: page.locator(name).click())
        road, deck = await rides(1)
        must(before <= road <= int(time.time() // 86400), f"{where}: the first road is {road} and not today's")
        first, no_way_back = await ends()
        must(no_way_back, f"{where}: a way to today's road from today's road")
        await self.shot(page, f"roads-{device}-today")
        await press("#again")
        must((await rides(2))[0] == road, f"{where}: not the same road again")
        second, _ = await ends()
        must(first != second and "2" in second, f"{where}: the second try is told like the first: {first} | {second}")
        await page.context.grant_permissions(["clipboard-read", "clipboard-write"])
        asks = await page.locator("#share").text_content()
        if thumbs:  # N2: a phone asks where to send it, and says nothing when that is closed again
            await page.evaluate("() => { globalThis.shared = []; navigator.share = async (what) => { shared.push(what.text); if (shared.length > 1) throw new DOMException('closed', 'AbortError'); }; }")
            for n in (1, 2):
                await press("#share")
                await page.wait_for_function("(n) => shared.length === n", arg=n)
            await page.evaluate(FRAMES)
            shared, quiet = await page.evaluate("(asks) => [shared, document.getElementById('text').hidden && document.getElementById('share').textContent === asks]", asks)
            must(quiet and shared[0] == shared[1] and shared[0].endswith(f"{self.link}?seed={road}&level=easy"), f"{where}: the share menu got {shared}, quiet {quiet}")
            await page.evaluate("() => { delete navigator.share; }")
        await press("#share")
        await page.wait_for_function("(text) => document.getElementById('share').textContent !== text", arg=asks)
        text = await page.evaluate("() => navigator.clipboard.readText()")
        must(text.endswith(f"{self.link}?seed={road}&level=easy") and len(text.splitlines()) == 2, f"{where}: a friend gets {text!r}")
        must(await page.evaluate("(text) => { const box = document.getElementById('text'); return !box.hidden && box.value === text; }", text), f"{where}: one does not see what was copied")
        looks_right(await page.evaluate(STATE), f"{where} after the copy")
        await self.shot(page, f"roads-{device}-copied")
        await page.evaluate("() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }")  # a page that may not copy shows the text
        await press("#share")
        await page.wait_for_function("(text) => { const box = document.getElementById('text'); return !box.hidden && box.value === text && box.selectionEnd === text.length; }", arg=text)
        looks_right(await page.evaluate(STATE), f"{where} with the text")
        await self.shot(page, f"roads-{device}-text")
        await press("#another")
        other, others = await rides(3)
        lies = await page.evaluate(LIES)
        fresh = [what for what in json.loads(others) if what not in json.loads(deck)]
        must(other >= 100_000 and len(fresh) >= 4, f"{where}: another road {other} brings only {fresh}")
        must(not (await ends())[1], f"{where}: no way back to today's road")
        await self.shot(page, f"roads-{device}-other")
        await press("#today")
        must((await rides(4))[0] == road, f"{where}: not back on today's road")
        friend = await self.page(f"{where} friend", width, height, f"?bot=road&seed={other}&level=normal", thumbs, language=language)  # an empty device; the link leads onto the same level as well
        await friend.wait_for_function("() => streamRide.state === 'ride'")
        must(await friend.evaluate("() => [streamRide.ride.seed, streamRide.ride.level]") == [other, "normal"] and await friend.evaluate(LIES) == lies, f"{where}: the link leads to another road")
        await friend.context.close()
        await page.context.close()


class Site(http.server.SimpleHTTPRequestHandler):
    """The finished folder as the site gives it out: under a long path, with that site's policy, files only. Beside it a made-up program that takes a text."""

    protocol_version = "HTTP/1.1"
    HOUR, BITS = 494000, 10

    def do_GET(self) -> None:
        if self.path != "/streams/send/proof":
            super().do_GET()
            return
        self.server.asked.append("proof")
        self.server.cookies += self.headers.get_all("Cookie") or []
        if self.server.mode in ("none", "gone"):
            self.say(404, b"<!doctype html>no such page", "text/html")
        else:
            self.say(200, json.dumps({"hour": self.HOUR, "bits": self.BITS}).encode())

    def do_POST(self) -> None:
        body = self.rfile.read(int(self.headers["Content-Length"]))
        self.server.asked.append("feedback")
        self.server.cookies += self.headers.get_all("Cookie") or []
        sha = lambda data: hashlib.sha256(data).hexdigest()  # noqa: E731
        right = int(sha(sha(f"feedback:{self.HOUR}:{sha(body)}".encode()).encode() + self.headers["X-Proof"].encode()), 16) < 1 << (256 - self.BITS)
        if self.server.mode == "full":
            self.say(503, b'{"error": "no more room"}')
        elif self.server.mode == "many":
            self.say(429, b"<!doctype html>slowly", "text/html")
        elif self.server.mode == "late" or not right or self.path != "/streams/send/feedback":
            self.server.mode = "ok"
            self.say(403, b'{"error": "that does not fit"}')
        else:
            self.server.texts.append(json.loads(body))
            self.say(200, b'{"sent": 1}')

    def say(self, status: int, body: bytes, kind: str = "application/json") -> None:
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self) -> None:
        self.send_header("Content-Security-Policy", POLICY)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *_: object) -> None:
        pass


@contextlib.contextmanager
def serving(top: Path, mode: str = "ok"):
    """mode: what the made-up program does: none, gone, ok, full, many, late."""
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Site, directory=top))
    server.mode, server.asked, server.texts, server.cookies = mode, [], [], []
    thread = threading.Thread(target=server.serve_forever, args=(0.05,))
    thread.start()
    try:
        yield server
    finally:
        server.shutdown()
        thread.join()
        server.server_close()


# Several browsers, since one draws all its pages one after the other. Names of parts, each a list of jobs.
CHROMIUM = {
    "hands": lambda c: [c.keys(), c.pad()],
    "thumbs": lambda c: [c.thumbs(*size) for size in PHONES],
    "starts": lambda c: [c.start(device) for device in DEVICES],
    "lessons": lambda c: [c.lessons("pc"), c.lessons("phone-small"), c.lessons("phone")],

    "tape": lambda c: [c.tape(device) for device in ("pc", "phone-small", "tablet")],
    "phones": lambda c: [c.phones(device) for device in ("pc", "laptop", "phone-small", "tablet")],
    "site": lambda c: [c.site(), c.pages(), c.fall(), c.slow()],
    "beside": lambda c: [c.beside(device) for device in DEVICES],
    "zoom": lambda c: [c.zoom("phone"), c.zoom("phone-small")],
    "trouble": lambda c: [c.trouble("lost", "pc"), c.trouble("other", "phone-small"), c.trouble("other", "tablet")],
    "no3d": lambda c: [c.trouble("no3d", "pc"), c.trouble("no3d", "phone-small")],
    "roads-pc": lambda c: [c.roads("pc")],  # a browser each: all pages of one share its clipboard
    "roads-phone": lambda c: [c.roads("phone-small")],
    "acts": lambda c: [c.acts("pc"), c.acts("phone-small")],
    "card": lambda c: [c.card()],
    "ends": lambda c: [c.first_end(device) for device in DEVICES],
    "flags": lambda c: [c.flags(means) for means in ("keys", "thumbs", "pad")],
} | {f"fork-{n}": lambda c, n=n: [c.fork(device, n) for device in ("pc", "phone-small", "tablet")] for n in range(3)} | {"moments": lambda c: [c.moments(seed) for seed in SEEDS]} | {device: lambda c, device=device: [c.bot(device)] for device in DEVICES} | {f"news-{device}": lambda c, device=device: [c.news(device, "train sheep scooter eat toilet"), c.news(device, "ufo rocket wind still fast")] for device in DEVICES}
# On a PC with a graphics card the pictures come from there; without one Chromium draws on the processor.
DRAWS = ["--use-angle=vulkan", "--enable-features=Vulkan", "--ignore-gpu-blocklist"] if Path("/dev/dri/renderD128").exists() else ["--enable-unsafe-swiftshader"]


async def chromium(part: str, link: str) -> None:
    with tempfile.TemporaryDirectory(prefix="ride") as folder:
        async with async_playwright() as play:
            browser = await play.chromium.launch(executable_path="/usr/bin/chromium", args=["--disable-3d-apis"] if part == "no3d" else DRAWS, env=os.environ | {"TMPDIR": folder})
            each = Chromium(browser, link)
            jobs = CHROMIUM[part](each)
            for result in await asyncio.gather(*jobs, return_exceptions=True):
                if isinstance(result, Exception):
                    at = [f"{step.name} {step.lineno}" for step in traceback.extract_tb(result.__traceback__) if step.filename == __file__]
                    must(False, f"{part}: {type(result).__name__} {result}, in {at}")
            for page, where in list(each.open.items()):  # whoever failed left its page open: say what it was doing
                must(False, f"{where}: stopped at {await page.evaluate(STATE)}")
            if part == "hands":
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
            node = subprocess.run(["node", "--input-type=module", "-e", f"import * as R from {json.dumps((HERE / 'rules.js').as_uri())}; process.stdout.write(({ROADS})(R));"], capture_output=True, text=True, check=True).stdout
            must(driver.execute_async_script(f"const done = arguments[0]; import('./rules.js').then((R) => done(({ROADS})(R)));") == node, f"{where}: other roads than in Node")
            sides = [lambda: key("a"), lambda: key("d")]
            mouse = ActionBuilder(driver, duration=40)
            mouse.pointer_action.move_to_location(640, 360).move_to_location(400, 300)
            key("s")
            until("streamRide.state === \"ride\"")
            mouse.perform()
        else:
            sides = [lambda: finger((0.1, 0.8)), lambda: finger((0.31, 0.8))]
            finger((0.6, 0.4))
            until("streamRide.state === \"ride\"")
            finger((0.75, 0.7), (0.65, 0.7), (0.55, 0.65))
        for turn in range(8):
            steps = driver.execute_script("return streamRide.ride.steps")
            sides[(turn + 1) % 2]()
            until("streamRide.ride.steps > arguments[0] + 40", steps)
        now = state()
        must(now["heard"] == 8 and now["s"] > 3 and now["yaw"] < -0.2, f"{where}: did not ride {now}")
        looks_right(now, where)
        driver.save_screenshot(str(BUILD / f"firefox-{what}.png"))
        driver.execute_script(PRESSED)
        road, flags = driver.execute_async_script("const done = arguments[0]; import('./rules.js').then(({ FLAGS }) => done([streamRide.ride.seed, FLAGS]));")
        for n, flag in enumerate(flags, 1):
            driver.execute_async_script(f"const done = arguments[1]; ({TO_FLAG})(arguments[0]).then(done);", [n, flag])
            until("streamRide.ride.flag === arguments[0] && streamRide.ride.saved !== null", n)
            driver.execute_script(f"({EMPTY})()")
            until("streamRide.state === \"end\"")
            driver.execute_async_script(f"const done = arguments[0]; ({WAIT})().then(done);")
            if what == "keys":
                key(" ")
            else:
                left, top, right, bottom = driver.execute_script("const b = document.getElementById('goOn').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom];")
                finger(((left + right) / 2 / width, (top + bottom) / 2 / height))
            took = wait.until(lambda d: d.execute_script(f"const n = arguments[0]; return {RIDES_AGAIN}", n + 1))  # noqa: B023
            came_back(driver.execute_script(f"return ({BACK})()"), took, f"{where} {n}", n, flag, road)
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
        jobs = {part: lambda part=part: chromium(part, link) for part in CHROMIUM} | {f"firefox-{what}": lambda what=what: asyncio.to_thread(firefox, what, link) for what in ("keys", "thumbs", "bot")}
        free = asyncio.Semaphore(AT_ONCE)

        async def turn(name: str) -> None:
            async with free:
                since = time.monotonic()
                await jobs[name]()
                print(f"  {name}: {time.monotonic() - since:.0f} s", flush=True)

        try:
            names = only or list(jobs)
            results = await asyncio.gather(*(turn(name) for name in names if name != "card"), return_exceptions=True)
            if "card" in names:  # last and alone: beside other browsers it would measure them
                results += await asyncio.gather(jobs["card"](), return_exceptions=True)
            for result in results:
                if isinstance(result, Exception):
                    must(False, f"{type(result).__name__}: {result}")
        finally:
            server.shutdown()
            thread.join()
            server.server_close()
        rides = [json.loads(file.read_text("utf-8")) for file in Path(logs).glob("*.json")]
        if only:
            sys.exit(f"only {only}: {found or 'nothing found'}")
        letters = (Path(logs) / "feedback.txt").read_text("utf-8") if (Path(logs) / "feedback.txt").exists() else ""
        must(letters.count(WROTE) == 1 and len(letters.splitlines()) == 3 and "here?seed=" in letters, f"N1: the file for feedback holds {letters!r}")
        must(len(rides) == 56, f"56 streams ended, {len(rides)} were written")
        onward = [ride for ride in rides if ride["again"]]
        must(len(onward) == 20 and all(ride["flag"] in (1, 2, 3, 4) and ride["from"] > 0 for ride in onward), f"20 of them began at a flag, {len(onward)} say so")
        must({ride["device"] for ride in rides} == {"keys", "gamepad", "touch", "bot both", "bot road"}, "a device is missing in the logs")
    print(f"{time.monotonic() - began:.0f} s\nRESULT: {'PASS' if not found else 'FAIL'}")
    sys.exit(1 if found else 0)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))

