
// One screen: it draws the ride twice, once for the player and once for the phone, and tells the server how the ride went.
import * as THREE from "./vendor/three/three.module.js";
import { makeChat } from "./chat.js";
import { makeHands } from "./hands.js";
import { axes, bend, bendTo, clock, isLive, LENGTH, LENS, mix, newRide, phone, place, signal, STEP, time } from "./rules.js";
import { makeSound } from "./sound.js";
import { makeWorld } from "./world.js";

const $ = (id) => document.getElementById(id), V = (a) => new THREE.Vector3(...a), page = document.body, ask = new URLSearchParams(location.search);
const fail = (what) => { $("trouble").hidden = false; $("trouble").textContent = `This went wrong:\n${what?.stack ?? what}`; };
addEventListener("error", (e) => fail(e.error ?? e.message)); addEventListener("unhandledrejection", (e) => fail(e.reason));

const canvas = $("picture"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.autoClear = false;
const world = makeWorld(), eyes = new THREE.PerspectiveCamera(60, 1, 0.1, 700), lens = new THREE.PerspectiveCamera((2 * Math.atan(LENS.y) * 180) / Math.PI, LENS.x / LENS.y, 0.1, 700);
eyes.layers.enable(world.RIDER);
const chat = makeChat($("chat")), sound = makeSound(), hands = makeHands(document, (side) => light(side));
let ride = newRide(1), run = null, state = "start", rides = 0, paused = false, last = 0, between = 0, shown = {}, bot = null, log = null, wasLive = true, frame = { x: 0, y: 0, w: 1, h: 1 }, endedAt = 0;

function size() {
  const w = innerWidth, h = innerHeight, touch = matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.5 : 2)); renderer.setSize(w, h, false); eyes.aspect = w / h;
  eyes.setViewOffset(w, h, w * (h < 480 ? -0.03 : 0.08), 0, w, h); // the bicycle rides beside the phone, between it and the thumb
  const wide = Math.min(w * (h < 480 ? 0.4 : 0.36), (h * 0.5 * LENS.x) / LENS.y), high = (wide * LENS.y) / LENS.x, gap = h < 480 ? 8 : 24;
  frame = { x: w - wide - gap, y: h < 480 ? gap : h - high - gap, w: wide, h: high };
  const edge = h < 480 ? 5 : 8; Object.assign($("phone").style, { left: `${frame.x - edge}px`, top: `${frame.y - edge}px`, width: `${frame.w + 2 * edge}px`, height: `${frame.h + 2 * edge}px` });
}

function light(side, no = false) { const key = document.querySelector(`#pedals [data-side="${side}"]`); key.classList.remove("down", "no"); void key.offsetWidth; key.classList.add(no ? "no" : "down"); clearTimeout(key.timer); key.timer = setTimeout(() => key.classList.remove("down", "no"), 130); }

const WORDS = {
  keys: { left: ["A", "left pedal"], right: ["D", "right pedal"], aim: ["Mouse", "aims the phone"], go: "Space, or push a pedal, and you are live.", again: "Space rides again. M turns the sound off." },
  gamepad: { left: ["Left shoulder", "left pedal"], right: ["Right shoulder", "right pedal"], aim: ["Right stick", "aims the phone"], go: "Push a pedal, and you are live.", again: "The lower button rides again." },
  touch: { left: ["Left thumb, left", "left pedal"], right: ["Left thumb, right", "right pedal"], aim: ["Right thumb", "drag to aim the phone"], go: "Push a pedal, and you are live.", again: "" },
};
function showStart() {
  const device = hands.now.device ?? (matchMedia("(pointer: coarse)").matches ? "touch" : "keys"), words = WORDS[device]; page.dataset.device = device;
  for (const item of document.querySelectorAll("#tries li")) { const [name, what] = words[item.dataset.try]; item.firstElementChild.textContent = name; item.lastElementChild.textContent = what; item.classList.toggle("done", hands.now.tried[item.dataset.try]); }
  $("ready").textContent = hands.ready() ? words.go : "Try all three once.";
  document.querySelector("#pedals [data-side=\"-1\"] b").textContent = device === "keys" ? "A" : "L"; document.querySelector("#pedals [data-side=\"1\"] b").textContent = device === "keys" ? "D" : "R";
}

function begin(seed, how) {
  ride = newRide(seed); rides += 1; world.reset(ride); chat.clear(); hands.take(); hands.lock(true); state = page.dataset.state = "ride"; paused = false; wasLive = true; shown = {}; page.classList.remove("paused");
  log = { ride: rides, seed, started: how, device: bot ? `bot ${bot}` : hands.now.device, pad: hands.now.padName, screen: [innerWidth, innerHeight, devicePixelRatio], renderer: gpu(), frames: 0, slow: 0, worst: 0, pushes: [], aim: [] };
  const each = robot ? robot(ride, seed) : null;
  let given = { pushes: [], yaw: 0, pitch: 0 };
  run = clock(ride, (i) => {
    if (each) return each();
    const now = { pushes: given.pushes, yaw: hands.now.yaw, pitch: hands.now.pitch }; given = { pushes: [] };
    for (const side of now.pushes) log.pushes.push([i, side]);
    if (i % 12 === 0 && log.aim.length < 6000) log.aim.push(Math.round(now.yaw * 100), Math.round(now.pitch * 100));
    return now;
  });
  run.give = (pushes) => { given.pushes.push(...pushes); };
}
const gpu = () => { const gl = renderer.getContext(), more = gl.getExtension("WEBGL_debug_renderer_info"); return String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 120); };

const ENDS = { bored: "Nobody is watching any more", cracked: "The phone is broken", arrived: "Once round the planet!" };
function finish() {
  state = page.dataset.state = "end"; endedAt = performance.now(); hands.lock(false); const n = Math.round;
  $("why").textContent = ENDS[ride.over]; const falls = ride.falls.length;
  $("numbers").textContent = `${n(ride.viewers)} watching at the end, ${n(ride.most)} at the best moment. ${n(Math.min(ride.s, LENGTH))} of ${n(LENGTH)} metres, ${falls === 1 ? "one fall" : `${falls} falls`}.`;
  $("how").textContent = WORDS[page.dataset.device].again; $("again").focus({ preventScroll: true });
  const { over, viewers, most, s, refused, filmed, battery } = ride;
  fetch("log", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ ...log, over, viewers: n(viewers), most: n(most), metres: n(s), seconds: n(time(ride)), refused, falls: ride.falls, filmed, battery: n(battery) }) }).catch(() => { $("how").textContent += " (This ride was not written down: the server does not answer.)"; });
}
const again = (how) => { if (state === "end" && performance.now() - endedAt > 350) { sound.start(); begin(seedFor(), how); } };
const seedFor = () => Number(ask.get("seed")) || (Date.now() % 1000000) + 1;

$("again").addEventListener("click", () => again("button"));
$("again").addEventListener("touchend", (e) => { e.preventDefault(); again("button"); }); // a media library organizer saw Chrome send no click for a tap soon after a swipe; not seen here
hands.now.onStart = () => (state === "end" ? again("gamepad") : 0);
addEventListener("keydown", (e) => { if (e.code === "KeyM") sound.toggle(); if (e.code !== "Space") return; e.preventDefault(); sound.start(); if (state === "end") again("space"); else if (state === "start" && hands.ready()) begin(seedFor(), "first"); });
for (const type of ["pointerdown", "keydown", "touchend"]) addEventListener(type, () => sound.start());
document.addEventListener("touchend", () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {}); });
const pause = () => { if (state === "ride" && !bot) { paused = true; page.classList.add("paused"); sound.stop(); } };
addEventListener("blur", pause); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }); document.addEventListener("contextmenu", (e) => e.preventDefault()); document.addEventListener("gesturestart", (e) => e.preventDefault());
addEventListener("resize", size);
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail("The graphics card was taken away. Load the page again."); });

function set(id, value, act) { if (shown[id] !== value) { shown[id] = value; act(value); } }
function show(now) {
  const live = isLive(ride);
  for (const event of ride.events) { sound.hear(event); chat.hear(event, now); } ride.events.length = 0;
  if (live && !wasLive) { sound.hear({ type: "back" }); chat.hear({ type: "back" }, now); } wasLive = live;
  chat.quiet(ride, now);
  set("count", Math.ceil(ride.viewers), (v) => { $("count").textContent = v; }); set("mood", ride.viewers < 40 ? "low" : ride.gain > 4 ? "up" : "", (v) => { $("viewers").className = v; });
  set("live", live, (v) => { $("live").className = v ? "" : "off"; $("live").textContent = v ? "LIVE" : "OFF"; });
  set("bars", Math.ceil(signal(ride.s) * 4 - 0.2), (v) => [...$("signal").children].forEach((bar, i) => bar.classList.toggle("on", i < v)));
  set("battery", Math.round(ride.battery), (v) => { $("battery").firstElementChild.style.width = `${v}%`; $("battery").classList.toggle("low", v < 20); });
  set("nothing", ride.battery <= 0 ? "Battery empty. Ride fast to charge it." : signal(ride.s) <= 0.2 ? "No signal" : "", (v) => { $("nothing").textContent = v; $("phone").classList.toggle("dark", v !== ""); });
  set("pays", ride.gain > 1.5, (v) => $("phone").classList.toggle("pays", v)); set("wet", Math.round(ride.wet * 4), (v) => { $("drops").style.opacity = Math.min(1, v / 8); });
  set("cracks", ride.cracks, (v) => [...$("cracks").children].forEach((path, i) => path.classList.toggle("on", i < v)));
}

let turn = 0, tilt = 0;
function draw(seconds, now) {
  world.draw(ride, seconds, between, now);
  const s = ride.s + (ride.crash ? 0 : ride.v * STEP * between), { ahead, right, up } = axes(s, ride.x);
  const want = Math.atan(bendTo(s + 3)) + 0.36 * ride.yaw; turn += (want - turn) * (1 - Math.exp(-seconds * 7)); tilt += (0.12 * ride.lean - tilt) * (1 - Math.exp(-seconds * 6));
  const forward = mix([Math.cos(turn), ahead], [Math.sin(turn), right]), side = mix([Math.cos(turn), right], [-Math.sin(turn), ahead]), near = innerHeight < 480 ? 0.96 : 0.85, middle = near * ride.x + (1 - near) * bend(s); // less room between thumb and phone, so it follows closer
  eyes.position.copy(V(mix([1, place(s, middle, 0)], [-5.6, forward], [3.1, up]))); eyes.up.copy(V(mix([Math.cos(tilt), up], [Math.sin(tilt), side]))); eyes.lookAt(V(mix([1, place(s, middle, 1.35)], [4.5, forward]))); eyes.updateMatrixWorld();
  const p = phone(ride); lens.position.copy(V(p.eye)); lens.matrixWorldNeedsUpdate = true; const m = new THREE.Matrix4().makeBasis(V(p.right), V(p.up), V(p.look).negate()); lens.quaternion.setFromRotationMatrix(m); lens.updateMatrixWorld();
  const w = innerWidth, h = innerHeight; renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(world.scene, eyes);
  if (state !== "ride" || $("phone").classList.contains("dark")) return;
  const y = h - frame.y - frame.h; renderer.setScissorTest(true); renderer.setScissor(frame.x, y, frame.w, frame.h); renderer.setViewport(frame.x, y, frame.w, frame.h); renderer.clear(); renderer.render(world.scene, lens); renderer.setScissorTest(false);
}

function tick(ms) {
  requestAnimationFrame(tick);
  const now = ms / 1000, seconds = last ? Math.max(0, now - last) : 0; last = now; hands.poll();
  if (state === "start") {
    const pushed = hands.now.device !== null && hands.ready() && hands.take().length > 0 && $("ready").dataset.ready === "yes"; $("ready").dataset.ready = hands.ready() ? "yes" : "no"; if (!hands.ready()) hands.take(); showStart();
    if (bot || pushed) begin(seedFor(), "first");
  } else if (state === "ride") {
    const pushes = hands.take();
    if (globalThis.streamRide.hold) return draw(0, now); // the page test holds the ride still for a picture
    if (paused) { if (pushes.length) { paused = false; page.classList.remove("paused"); sound.start(); } } else {
      const refused = ride.refused; run.give(pushes); for (let n = 0; n < speed; n++) between = run(seconds); if (ride.refused > refused && !ride.crash) { sound.hear({ type: "refused" }); if (pushes.length) light(pushes.at(-1), true); }
      if (last && seconds) { log.frames += 1; if (seconds > 0.02) log.slow += 1; log.worst = Math.max(log.worst, Math.round(seconds * 1000)); }
      show(now); if (ride.over) finish();
    }
  } else if (hands.take().length && hands.now.device === "gamepad") again("pedal");
  draw(paused ? 0 : Math.min(seconds, 0.05), now);
}

// ?bot=both|road|phone rides by itself (the page test and its pictures); ?speed=4 goes faster.
let robot = null; const speed = Math.min(12, Math.max(1, Math.round(Number(ask.get("speed")) || 1)));
if (["both", "road", "phone"].includes(ask.get("bot"))) { bot = ask.get("bot"); const { person } = await import("./bots.js"); robot = (r, seed) => person(r, seed, bot); }
world.reset(ride); size(); showStart(); globalThis.streamRide = { hold: false, get ride() { return ride; }, get state() { return state; }, hands, get log() { return log; }, get frame() { return frame; }, get bike() { const p = V(place(ride.s, ride.x, 0.9)).project(eyes); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; } };
requestAnimationFrame(tick);

