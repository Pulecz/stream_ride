// One screen: it draws the ride twice, once for the player and once for the phone. Everything the player reads comes from words.js.
import * as THREE from "./vendor/three/three.module.js";
import { makeAlbum } from "./album.js";
import { makeCards, nextPedal } from "./cards.js";
import { pacer } from "./pace.js";
import { makeChat, nameOf } from "./chat.js";
import { device, low, onDevice, pageHigh, pageWide } from "./device.js";
import { makeFeedback } from "./feedback.js";
import { makeHands } from "./hands.js";
import { CODE, LOGS, NEWS, WIKI } from "./place.js";
import { ACTS, along, another, alongTo, axes, BATTERY, clock, dot, FLAGS, goOn, guide, hears, isLive, KINDS, LEARN, LENGTH, LENS, LEVELS, mix, newRide, phone, phoneOf, PHONES, place, reach, riderThing, score, signal, STEP, TAPE, tapeThing, thingPoint, time } from "./rules.js";
import { addPictures, addScore, dayOf, DRAWN, savedLanguage, savedLevel, saveDrawing, savedDrawing, savedQuiet, saveLanguage, saveLevel, saveQuiet, saveTaught, today, wasTaught } from "./scores.js";
import { makeSound } from "./sound.js";
import { showTrouble, wayOut } from "./trouble.js";
import { words as english } from "./words.js";
import { words as korean } from "./words.ko.js";
import { makeWorld } from "./world.js";

const $ = (id) => document.getElementById(id), V = (a) => new THREE.Vector3(...a), page = document.body, ask = new URLSearchParams(location.search);
const LANGUAGES = [english, korean]; let words = LANGUAGES.find((w) => w.code === (savedLanguage() ?? (navigator.language ?? "").slice(0, 2))) ?? english;
const sight = document.querySelector("meta[name=viewport]"), free = sight.content;
/** Two fingers enlarge every screen but the ride, where two thumbs lie on the glass (D-065). Off: the page has its normal size again at once. */
const zoom = (on) => { sight.content = on ? free : `${free}, maximum-scale=1, user-scalable=no`; };
const fail = (what, kind = "other") => { zoom(true); page.dataset.state = "trouble"; document.documentElement.lang = words.code; showTrouble($("trouble"), words, kind, what); };
addEventListener("error", (e) => fail(e.error ?? e.message)); addEventListener("unhandledrejection", (e) => fail(e.reason));

const canvas = $("picture");
function draws() {
  try { return new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch (error) { fail(error, "no3d"); throw error; } // without it there is nothing to play
}
const renderer = draws();
renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; // drawn once, seen by both pictures
const world = makeWorld({ light: device() === "touch" }), eyes = new THREE.PerspectiveCamera(60, 1, 0.1, 700), lens = new THREE.PerspectiveCamera((2 * Math.atan(LENS.y) * 180) / Math.PI, LENS.x / LENS.y, 0.1, 700);
eyes.layers.enable(world.RIDER);
const cards = makeCards(), chat = makeChat($("chat")), sound = makeSound(savedQuiet()), album = makeAlbum(), hands = makeHands(document, (side) => light(side), () => pulse(), (on) => $("brake").classList.toggle("down", on)); world.setShadows(true, device() === "touch" ? 1024 : 2048);
let ride = newRide(1), run = null, state = "start", rides = 0, paused = false, last = 0, between = 0, shown = {}, bot = null, log = null, wasLive = true, frame = { x: 0, y: 0, w: 1, h: 1 }, endedAt = 0, said = "", bubbleEnds = 0;
const among = (level) => (Object.hasOwn(LEVELS, level ?? "") ? level : null); let level = among(ask.get("level")) ?? among(savedLevel()) ?? "easy"; // a friend's link says which one it was

// ---- what it runs on

const touch = () => (hands.now.device ? hands.now.device === "touch" : device() === "touch");
const means = () => hands.now.device ?? (device() === "touch" ? "touch" : "keys"); // before anybody did anything: what this device is made for
const quality = { level: 0, sharp: 1, shadows: true, outlines: true, half: ask.has("half") || device() === "touch" };
function size() {
  const w = pageWide(), h = pageHigh(), thumbs = touch(), small = low();
  page.dataset.device = means(); page.dataset.kind = thumbs ? "touch" : "desktop";
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, device() === "touch" ? 1.5 : 2) * quality.sharp); renderer.setSize(w, h, false); eyes.aspect = w / h;
  eyes.setViewOffset(w, h, w * (thumbs ? -0.03 : 0.08), 0, w, h); // the bicycle rides beside the phone, between it and the thumb
  const tablet = state === "ride" && phoneOf(ride) === 2; page.dataset.phone = $("phone").dataset.phone = state === "ride" ? phoneOf(ride) : 0; // the last one hides half the road
  const wide = Math.min(w * (tablet ? (thumbs ? 0.47 : 0.46) : thumbs ? 0.4 : 0.36), (h * (tablet ? (thumbs ? 0.6 : 0.68) : thumbs && !small ? 0.4 : 0.5) * LENS.x) / LENS.y), high = (wide * LENS.y) / LENS.x, gap = (small ? 8 : 24) + (tablet ? 6 : 0), edge = tablet ? 14 : small ? 5 : 8;
  frame = { x: w - wide - gap, y: thumbs ? gap : h - high - gap, w: wide, h: high };
  const chatEnds = $("stream").getBoundingClientRect().right + 6; // on a phone the card stands between the chat and the picture
  Object.assign($("act").style, thumbs ? { left: `${chatEnds}px`, width: `${frame.x - edge - 6 - chatEnds}px` } : { left: "", width: "" });
  Object.assign($("phone").style, { left: `${frame.x - edge}px`, top: `${frame.y - edge}px`, width: `${frame.w + 2 * edge}px`, height: `${frame.h + 2 * edge}px` });
}
const HEAVY = 8; let worked = 0; // milliseconds: so long the last frame kept the game busy; the rest of the time it waited for the browser and the computer
/** Every frame of a ride goes into its log: all of them, those of the event that runs, and those with a wet lens (C8). */
function count(seconds) {
  const slow = seconds > 0.02 ? 1 : 0; log.frames += 1; log.slow += slow; log.worst = Math.max(log.worst, Math.round(seconds * 1000));
  log.work += worked; log.busiest = Math.max(log.busiest, Math.round(worked)); if (slow && worked > HEAVY) log.heavy += 1; const part = Math.floor(time(ride) / 10); while (log.late.length <= part) log.late.push(0); log.late[part] += slow; // whether the game itself was at work while a frame came late, and when that was
  for (const what of [ride.act?.what ?? "road", ...(ride.wet > 0.2 ? ["wet lens"] : [])]) { const here = (log.by[what] ??= [0, 0]); here[0] += 1; here[1] += slow; }
  if (!bot || ask.has("watch")) watch(seconds);
}
const LEAST = device() === "touch" ? 5 : 6, pace = pacer(LEAST, device() === "touch");
/** How much is drawn: auto, low or high. Only auto changes by itself (D-058). */
let drawing = ["low", "high"].find((name) => name === savedDrawing()) ?? "auto";
/** When frames come late, the game leaves something out (D-028, drawAt), and takes it back before another ride (begin). */
function watch(seconds) { if (drawing !== "auto") return; const level = pace.tell(seconds); if (level !== quality.level) drawAt(level); }
/** 0: everything. A computer gives up sharpness first (1 to 3), then shadows (4), outlines and grass (5), and every second picture of the phone (6). A phone
 * has that last one from the start and gives up shadows (1), outlines and grass (2) and only then sharpness (3 to 5): measured on a warm one, fewer points gained nothing. */
function drawAt(level) {
  if (level !== pace.level) pace.go(level); // a test asked for it
  const hand = device() === "touch", less = hand ? level + 3 : level;
  Object.assign(quality, { level, sharp: 0.82 ** (hand ? Math.max(0, level - 2) : Math.min(level, 3)), shadows: less < 4, outlines: less < 5, half: hand || level > 5 || ask.has("half") });
  world.setShadows(quality.shadows, device() === "touch" ? 1024 : 2048); world.setOutlines(quality.outlines); world.setDetail(quality.outlines); size();
}
const gpu = () => { const gl = renderer.getContext(), more = gl.getExtension("WEBGL_debug_renderer_info"); return String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 120); };

// ---- words

function speak() {
  document.documentElement.lang = words.code; for (const item of document.querySelectorAll("[data-word]")) item.textContent = words[item.dataset.word];
  const other = LANGUAGES.find((w) => w !== words); for (const button of document.querySelectorAll(".language")) { button.lastElementChild.textContent = other.name; button.lang = other.code; }
  $("out").replaceChildren(...wayOut(words)); shown = {}; said = ""; levels(); settings(); if (state === "end") told(); // the box of the feedback lies over the button that changes the language
}
for (const button of document.querySelectorAll(".language")) button.addEventListener("click", () => { words = LANGUAGES.find((w) => w !== words); saveLanguage(words.code); speak(); });

/** What the two buttons beside the language say, on both screens: how much is drawn, and whether there is sound. During a ride a line over the chat says that it is off. */
function settings() {
  for (const button of document.querySelectorAll(".drawing")) button.lastElementChild.textContent = words.drawing[drawing];
  const says = words.sound[sound.quiet ? "off" : "on"]; for (const button of document.querySelectorAll(".sound")) { button.lastElementChild.textContent = says; button.classList.toggle("off", sound.quiet); }
  $("muted").textContent = says + (means() === "keys" ? " (M)" : ""); $("muted").hidden = !sound.quiet;
}
for (const button of document.querySelectorAll(".drawing")) button.addEventListener("click", () => { const all = Object.keys(words.drawing); drawing = all[(all.indexOf(drawing) + 1) % all.length]; saveDrawing(drawing); drawAt(drawing === "low" ? LEAST : 0); settings(); button.blur(); });
/** On or off, by M or by the button. Who turns it on reads that for a moment. */
function hush() { const quiet = sound.toggle(); saveQuiet(quiet); settings(); clearTimeout($("muted").timer); if (!quiet) { $("muted").hidden = false; $("muted").timer = setTimeout(() => { $("muted").hidden = !sound.quiet; }, 1600); } }
for (const button of document.querySelectorAll(".sound")) button.addEventListener("click", () => { hush(); button.blur(); });

/** The three levels of difficulty, on the start and on the end screen (D-051). */
function levels() {
  for (const row of document.querySelectorAll(".levels")) row.replaceChildren(...Object.keys(LEVELS).map((name) => {
    row.setAttribute("aria-label", words.difficulty); const button = document.createElement("button"); Object.assign(button, { type: "button", textContent: words.levels[name], title: words.levelsHow[name] }); button.dataset.level = name; button.setAttribute("role", "radio"); button.setAttribute("aria-checked", name === level); button.addEventListener("click", () => { choose(name); button.blur(); }); return button;
  }));
  $("level").textContent = words.levelsHow[level];
}
function choose(name) { if (!among(name) || name === level || state === "ride") return; level = name; saveLevel(level); levels(); if (state === "end") told(); }
addEventListener("keydown", (e) => { const n = /^(?:Digit|Numpad)([123])$/.exec(e.code); if (n && !e.repeat && !e.target.closest?.("textarea")) choose(Object.keys(LEVELS)[n[1] - 1]); });
hands.now.onLevel = (by) => choose(Object.keys(LEVELS)[Object.keys(LEVELS).indexOf(level) + by]);

function flash(key, name) { key.classList.remove(name); void key.offsetWidth; key.classList.add(name); clearTimeout(key.timer); key.timer = setTimeout(() => key.classList.remove(name), 130); }
const light = (side) => flash(document.querySelector(`#pedals [data-side="${side}"]`), "down"), pulse = () => flash($("voice"), "down");

function showStart() {
  const now = means(), text = [now, words.code].join();
  if (text === said) return; said = text; size();
  $("ready").textContent = words.begin[now]; $("help").textContent = wasTaught() ? words.hands[now] : ""; $("teach").hidden = !wasTaught(); $("voice").firstElementChild.textContent = words.voice.scream;
  document.querySelector("#pedals [data-side=\"-1\"] b").textContent = now === "keys" ? "A" : "L"; document.querySelector("#pedals [data-side=\"1\"] b").textContent = now === "keys" ? "D" : "R";
}

// ---- a ride

/** from: a ride that is over, for a new stream from its last flag. What was asked there is asked again. teach: once more from the first card on, for a friend with this device in their hands. */
function begin(seed, how, from = null, teach = false) {
  if (drawing === "auto") { const level = pace.between(); if (level !== quality.level) drawAt(level); }
  ride = from ? goOn(from) : newRide(seed, bot ? !ask.has("teach") : wasTaught() && !teach, level); rides += 1; world.reset(ride); chat.clear(); if (from) album.goOn(ride); else album.clear(); cards.clear(); hands.take(); hands.shouted(); hands.lock(true); state = page.dataset.state = "ride"; paused = false; wasLive = true; shown = {}; zoom(false); if (!bot && means() === "touch") full(); page.classList.remove("paused"); $("act").hidden = $("bubble").hidden = true; size();
  said = ""; showStart(); // the names of the keys, now that the device is known
  log = { ride: rides, seed, difficulty: ride.level, graphics: drawing, started: how, flag: from ? ride.flag : 0, again: ride.again, from: ride.steps, learnt: {}, device: bot ? `bot ${bot}` : hands.now.device, kind: device(), language: words.code, pad: hands.now.padName, screen: [innerWidth, innerHeight, devicePixelRatio], renderer: gpu(), frames: 0, slow: 0, worst: 0, work: 0, busiest: 0, heavy: 0, late: [], by: {}, voices: 0, brakes: 0, drawn: ride.drawn, pushes: [], aim: [], voiced: [], braked: [] }; // the last four with their steps, so that a ride can be ridden again exactly
  const each = robot ? robot(ride, seed) : null;
  let given = { pushes: [], voice: false };
  run = clock(ride, (i) => {
    if (each) return each();
    const now = { ...given, yaw: hands.now.yaw, pitch: hands.now.pitch, brake: hands.now.brake }; given = { pushes: [], voice: false };
    for (const side of now.pushes) log.pushes.push([i, side]);
    if (now.voice) { log.voices += 1; log.voiced.push(i); } if (now.brake !== log.braked.length % 2 > 0) log.braked.push(i);
    if (i % 12 === 0 && log.aim.length < 6000) log.aim.push(Math.round(now.yaw * 100), Math.round(now.pitch * 100));
    return now;
  });
  run.give = (pushes, voice) => { given.pushes.push(...pushes); given.voice ||= voice; };
}

let ended = null; const FRAMES = [...KINDS, "crash"]; // the album has one frame for each
const feedback = makeFeedback($, () => words, () => ride.seed);
/** Where the end screen leads: what changed, how the game was made, the wiki, the code. */
function links() {
  const wiki = WIKI && WIKI + (words === english ? "" : `${words.code}/`);
  for (const [id, to] of Object.entries({ news: NEWS, made: wiki && `${wiki}example-stream-ride.html`, wiki: wiki && `${wiki}index.html`, source: CODE })) { $(id).hidden = !to; if (to) $(id).href = to; }
}
function told() { // the end screen, again after a change of the language
  const { over, result, numbers } = ended;
  $("why").textContent = words.ends[over]; document.querySelector("#score b").textContent = numbers.score; $("new").textContent = result.place === 0 && result.rides > 1 ? words.newBest : result.tries > 1 && numbers.score > result.before ? words.roadBest : "";
  $("road").textContent = `${roadName(numbers.road)}, ${words.tries(result.tries, result.before)}`; $("today").hidden = numbers.road === today(); $("share").lastElementChild.textContent = words.share; $("text").hidden = true; links(); feedback.offer();
  $("numbers").textContent = words.numbers(numbers); $("played").textContent = words.levels[numbers.level]; $("best").textContent = words.best(words.levels[numbers.level]); const flag = flagged(); $("goOn").hidden = !flag; $("goOn").textContent = words.goOn(flag); $("again").textContent = flag ? words.fromStart : words.again; $("how").textContent = (flag ? words.goOnHow : words.againHow)[means()]; $("rides").textContent = !result.saved ? words.noStore : words.rides(result.rides) + (ended.kept.saved ? "" : ` ${words.noRoom}`);
  $("album").previousElementSibling.hidden = ended.pictures.length === 0;
  $("album").replaceChildren(...ended.pictures.slice(0, 4).map(({ kind, brought, canvas: picture }) => { const item = document.createElement("figure"), text = document.createElement("figcaption"); text.textContent = `${words.kinds[kind]} +${Math.round(brought)}`; item.append(picture, text); return item; }));
  const { album: frames, fresh } = ended.kept; $("filled").textContent = words.album(Object.keys(frames).length, FRAMES.length);
  $("frames").replaceChildren(...FRAMES.map((kind) => { // always in the same place, so that one sees which is missing
    const item = document.createElement("li"); if (!frames[kind]) { item.textContent = "?"; return item; }
    const picture = new Image(); picture.src = frames[kind].picture; picture.alt = picture.title = words.kinds[kind] + (fresh.includes(kind) ? `, ${words.fresh}` : ""); item.className = fresh.includes(kind) ? "full fresh" : "full"; item.append(picture); return item;
  }));
  const day = new Intl.DateTimeFormat(words.code, { month: "short", day: "numeric" });
  $("table").replaceChildren(...result.best.map((r, i) => { const item = document.createElement("li"); item.className = i === result.place ? "now" : ""; for (const text of [r.score, `${r.metres} m${r.again ? ` (+${r.again})` : ""}`, `${words.falls} ${r.falls}`, day.format(r.at)]) { const cell = document.createElement("span"); cell.textContent = text; item.append(cell); } return item; }));
}
/** The road as people call it: today's, that of a day, or its number. sent: for a friend, who may read it tomorrow. */
function roadName(road, sent = false) {
  const day = dayOf(road); return road === today() && !sent ? words.road.today : day ? words.road.day(new Intl.DateTimeFormat(words.code, { month: "short", day: "numeric", timeZone: "UTC" }).format(day)) : words.road.other(road);
}
/** What a friend gets: the numbers, and a link that leads onto the same road, also tomorrow. A phone asks where to send it; elsewhere it is copied, and one sees what. */
async function share() {
  const { numbers, result } = ended, text = `${words.text({ ...numbers, road: roadName(numbers.road, true), level: words.levels[numbers.level], tries: result.tries })}\n${location.origin}${location.pathname}?seed=${numbers.road}&level=${numbers.level}`;
  if (device() === "touch" && navigator.share) { try { await navigator.share({ text }); return; } catch (error) { if (error.name === "AbortError") return; } } // closed without sending it
  const say = (what) => { $("share").lastElementChild.textContent = what; }; $("text").value = text; $("text").hidden = false;
  try { await navigator.clipboard.writeText(text); say(words.copied); } catch { say(words.copyIt); $("text").focus({ preventScroll: true }); $("text").select(); } // a page without https may not copy
}
function finish() {
  state = page.dataset.state = "end"; endedAt = performance.now(); zoom(true); hands.lock(false); $("act").hidden = $("bubble").hidden = true; const n = Math.round;
  const numbers = { score: score(ride), road: ride.seed, level: ride.level, most: n(ride.most), viewers: n(ride.viewers), metres: n(Math.min(ride.s, LENGTH)), length: n(LENGTH), falls: ride.falls.length, again: ride.again, tape: n(TAPE.metre * ride.repairs.reduce((sum, r) => sum + r.turns, 0)) };
  const pictures = album.taken(), result = addScore({ ...numbers, at: Date.now() }, undefined, ride.again ? ended?.result : null); // the scores first: they need little room
  ended = { over: ride.over, numbers, pictures, result, kept: addPictures(pictures.map(({ kind, brought, canvas: picture }) => ({ kind, brought, picture: picture.toDataURL("image/jpeg", 0.7) })), FRAMES) }; feedback.fresh(); told(); $(flagged() ? "goOn" : "again").focus({ preventScroll: true });
  if (!LOGS) return;
  const { over, filmed, earned, happened, battery } = ride;
  fetch("log", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ ...log, work: Math.round(100 * log.work / Math.max(1, log.frames)) / 100, device: bot ? log.device : hands.now.device, over, ...numbers, seconds: n(time(ride)), falls: ride.falls, filmed, earned, happened, ate: ride.things.filter((o) => o.eaten).map((o) => n(o.s)), battery: n(100 * battery / BATTERY.banks), phone: phoneOf(ride), level: pace.level, means: pace.means.map((s) => Math.round(1e4 * s) / 10), vain: pace.vain, sharp: quality.sharp, shadows: quality.shadows, outlines: quality.outlines, half: quality.half }) }).then((answer) => { if (!answer.ok) throw new Error(answer.status); }).catch(() => { $("how").textContent += ` ${words.unwritten}`; });
}
const same = () => ride.seed, other = () => another(ride.drawn, DRAWN + (Date.now() % 900000));
const again = (how, wait = 900, road = same, from = null) => { if (state === "end" && !feedback.open && performance.now() - endedAt > wait) { sound.start(); begin(road(), how, from); } }; // whoever still screams does not start by accident
/** Where a new stream would start, in metres, or 0: the ride got round, no flag was reached, or somebody chose another level. */
const flagged = () => (ride.over !== "arrived" && ride.saved && ride.level === level ? FLAGS[ride.flag - 1] : 0);
const onward = (how, wait = 900) => again(how, wait, same, flagged() ? ride : null);
const asked = () => { const road = Number(ask.get("seed")); return Number.isSafeInteger(road) && road > 0 ? road : today(); }; // the road of the link, or today's

for (const [button, starts] of [["goOn", () => onward("flag", 350)], ["again", () => again("button", 350)], ["another", () => again("button", 350, other)], ["today", () => again("button", 350, () => today())]]) {
  $(button).addEventListener("click", starts);
  $(button).addEventListener("touchend", (e) => { e.preventDefault(); starts(); }); // Chrome is known to send no click for a tap soon after a swipe; not seen here
}
$("share").addEventListener("click", share); $("teach").addEventListener("click", () => { if (state !== "start") return; $("teach").blur(); sound.start(); begin(asked(), "teach", null, true); });
hands.now.onStart = () => onward("gamepad"); hands.now.onOther = () => again("gamepad", 900, other);
addEventListener("keydown", (e) => { if (e.code === "KeyM" && !e.repeat && !e.target.closest?.("textarea")) hush(); if (e.repeat || !["Space", "KeyN", "KeyR"].includes(e.code)) return; sound.start(); if (e.code === "KeyN") again("key", 900, other); else if (e.code === "KeyR") again("key"); else if ([flagged() ? "goOn" : "again", undefined].includes(e.target.closest?.("button")?.id)) onward("space"); }); // on another button Space presses that one
for (const type of ["pointerdown", "keydown", "touchend"]) addEventListener(type, () => sound.start());
/** The ride takes the whole glass. Asked for when it begins, and again by the next finger when somebody has left it. */
function full() { if (!document.fullscreenElement && navigator.userActivation?.isActive !== false) document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {}); }
document.addEventListener("touchend", (e) => { if (page.dataset.state === "ride" || e.target.closest?.("#sideways")) full(); }); // it also turns a phone that does not turn by itself
// Chrome enlarges nothing while a page has the whole glass, so two fingers leave that first (D-065).
document.addEventListener("touchstart", (e) => { if (e.touches.length > 1 && page.dataset.state !== "ride" && document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
const pause = () => { if (state === "ride" && !bot) { paused = true; page.classList.add("paused"); sound.stop(); } };
addEventListener("blur", pause); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }); document.addEventListener("contextmenu", (e) => e.preventDefault()); document.addEventListener("gesturestart", (e) => { if (page.dataset.state === "ride") e.preventDefault(); }); // Safari does not ask the page whether it may be enlarged
addEventListener("resize", size); onDevice(() => { said = ""; size(); });
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail("webglcontextlost: the browser took the graphics card away", "lost"); });

// ---- what the player reads during a ride

const BUBBLES = { scream: "scream", thanks: "thanks", fall: "bam" };
const LASTS = { film: ACTS.filmFor, ufo: ACTS.skyFor, rocket: ACTS.skyFor, still: ACTS.stillFor, eat: ACTS.eatFor, toilet: ACTS.toiletFor }; // how long it has to be held
/** Which way to turn the phone for what waits outside its picture: somebody behind you, or something in the sky. */
function outside() {
  const { act } = ride, thing = ride.tape ? null : guide(ride) ?? (ride.rider && ride.rider.fresh > 0.3 ? riderThing(ride) : act && (act.what === "scooter" || act.kind) && act.thing && !act.got ? act.thing : null); if (!thing || ride.crash || !isLive(ride)) return "";
  const p = phone(ride), to = mix([1, thingPoint(thing)], [-1, p.eye]), deep = dot(to, p.look), across = dot(to, p.right), high = dot(to, p.up);
  if (deep > 0 && Math.abs(across / deep) < LENS.x) return high / deep > LENS.y ? "up" : ""; return across > 0 ? "right" : "left";
}
function set(id, value, act) { if (shown[id] !== value) { shown[id] = value; act(value); } }
/** What a card of cards.js says: what is asked, and how it is done. */
function says({ what, ...of }) {
  const how = means(), gives = ({ from = 0 }) => [words.gifts[from % words.gifts.length](nameOf(from)), words.sayThanks];
  switch (what) {
    case "tape": return [words.tape, words.tapeHow[how]];
    case "lesson": return [words.lessons[of.lesson], words.how[how][of.lesson]];
    case "fork": return words.forks[of.fork].sign;
    case "way": return words.forks[of.fork][of.way === 2 ? "left" : "right"];
    case "gift": return gives(of);
    case "act": return of.act === "gift" ? gives(of) : [of.act === "film" ? words.acts.film[of.kind] : words.acts[of.act], ""];
    case "missed": return [words.lost[of.act] ?? words.missed, ""];
    case "phone": return [words.phones[of.n], ride.tape ? words.tapeHow[how] : ""];
    case "mended": return [of.whole ? words.mended : words.enough, ""];
    case "comes off": return [words.comesOff, ""];
    case "rescue": return [words.rescue(nameOf(of.from)), words.rescued];
    default: return [words[what], ""]; // done, flag
  }
}
function hear(event, now) {
  sound.hear(event); if (hears(ride)) chat.hear(event, now); world.hear(ride, event); cards.hear(event, ride, now);
  if (event.type === "learnt") { log.learnt[event.what] = Math.round(time(ride)); if (ride.lessons.length === 0) saveTaught(); }
  if (event.type === "brake") log.brakes += 1; if (event.type === "way") log.ways = [...ride.ways]; if (event.type === "phone") size(); if (event.type === "rescue") log.rescued = event.why;
  if (BUBBLES[event.type]) { const look = BUBBLES[event.type]; $("bubble").hidden = false; $("bubble").textContent = words.bubble[look]; $("bubble").className = look; bubbleEnds = now + 0.9; }
}
function show(now) {
  const live = isLive(ride), { act } = ride;
  for (const event of ride.events) hear(event, now); ride.events.length = 0;
  if (live && !wasLive) { sound.hear({ type: "back" }); chat.hear({ type: "back" }, now); } wasLive = live;
  if (hears(ride)) chat.quiet(ride, now); set("means", means(), () => { said = ""; showStart(); settings(); }); // other hands took over before the first push
  const card = cards.see(ride, now); set("card", card ? JSON.stringify([card, means(), ride.tape !== null]) : "", (v) => { $("act").hidden = !v; if (v) { [$("ask").textContent, $("todo").textContent] = says(card); $("act").className = card.look; $("act").dataset.what = card.what; } }); if (now > bubbleEnds) $("bubble").hidden = true;
  const limit = act?.waits || ["rain", "rider", "train"].includes(act?.what) ? 0 : ACTS[act?.what];
  set("clock", act && limit ? Math.ceil(50 * (1 - act.at / limit)) : 0, (v) => { $("clock").style.width = `${Math.max(0, 2 * v)}%`; }); set("next", nextPedal(ride), (v) => { for (const pedal of document.querySelectorAll("#pedals span")) pedal.classList.toggle("next", Number(pedal.dataset.side) === v); });
  set("held", ride.tape ? Math.round(20 * ride.tape.turns / TAPE.turns) : guide(ride) ? Math.min(20, Math.ceil(20 * ride.lesson.held / LEARN.shows)) : act?.held && LASTS[act.what] ? Math.min(20, Math.ceil(20 * act.held / LASTS[act.what])) : 0, (v) => { $("held").style.width = `${5 * v}%`; });
  const heard = hears(ride); set("voice", heard && (act?.what === "gift" || ride.also) ? "thanks" : ride.tape ? "enough" : heard && ride.cheek > 0 ? "cheek" : "", (v) => { $("voice").dataset.asks = v; $("voice").firstElementChild.textContent = words.voice[v] ?? words.voice.scream; });
  set("count", Math.ceil(ride.viewers), (v) => { $("count").textContent = v; }); set("mood", ride.viewers < 40 ? "low" : ride.gain > 4 ? "up" : "", (v) => { $("viewers").className = v; });
  set("live", live, (v) => { $("live").className = v ? "" : "off"; $("live").textContent = v ? words.live : words.off; });
  set("bars", Math.ceil(reach(ride) * 4 - 0.2), (v) => [...$("signal").children].forEach((bar, i) => bar.classList.toggle("on", i < v)));
  set("battery", Math.ceil(ride.battery * 20), (v) => { [...$("battery").children].forEach((bank, i) => bank.style.setProperty("--full", `${Math.max(0, Math.min(100, 5 * v - 100 * i))}%`)); $("battery").classList.toggle("low", v < 0.5 * 20); });
  set("spares", PHONES.length - 1 - phoneOf(ride), (v) => [...$("spares").children].forEach((phone, i) => phone.classList.toggle("gone", i < PHONES.length - 1 - v)));
  set("nothing", ride.away > 0 ? words.away : ride.swap > 0 && !ride.crash ? words.swap : ride.flat || ride.battery <= 0 ? words.empty : signal(ride.s) <= 0.2 ? words.tunnel : reach(ride) <= 0.2 ? words.lean : "", (v) => { $("nothing").textContent = v; $("phone").classList.toggle("dark", v !== ""); });
  set("look", outside(), (v) => { $("look").hidden = v === ""; $("look").dataset.way = v; });
  set("pays", ride.shows > 1.5, (v) => $("phone").classList.toggle("pays", v)); set("wet", Math.round(ride.wet * 4), (v) => { $("drops").style.opacity = Math.min(1, v / 8); });
  set("cracks", ride.crash ? "wait" : ride.cracks - 2 * phoneOf(ride), (v) => { if (v !== "wait") for (const path of $("cracks").children) path.classList.toggle("on", v > 0); });
}

// ---- drawing

let turn = 0, tilt = 0, lane = 0, wide = 60, odd = false, slate = null;
const at = (height) => { const p = V(place(ride.s, ride.x, height)).project(eyes); return [((p.x + 1) / 2) * pageWide(), ((1 - p.y) / 2) * pageHigh()]; };
const OLD = 132; // points across the picture of the old phone
/** The picture of the phone kept from one frame to the next, for devices that cannot draw it every time, and for the old phone, whose picture is coarse. */
function drawSlate(wanted) { // wanted: the album takes this one, so it has to be what is there now
  if (!slate) { const target = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 2 }), scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: target.texture, depthTest: false }))); slate = { target, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1) }; }
  const old = phoneOf(ride) === 1, k = old ? OLD / frame.w : renderer.getPixelRatio(), w = Math.round(frame.w * k), h = Math.round(frame.h * k); slate.target.texture.magFilter = old ? THREE.NearestFilter : THREE.LinearFilter; if (slate.target.width !== w || slate.target.height !== h) { slate.target.setSize(w, h); odd = false; }
  odd = wanted || !odd; if (odd) { renderer.setRenderTarget(slate.target); renderer.clear(); renderer.render(world.scene, lens); renderer.setRenderTarget(null); }
}
function draw(seconds, now) {
  world.draw(ride, seconds, between, now);
  const s = ride.s + (ride.crash ? 0 : ride.v * STEP * between), { ahead, right, up } = axes(s, ride.x);
  const want = Math.atan(alongTo(ride, s + 3)) + 0.36 * ride.yaw; turn += (want - turn) * (1 - Math.exp(-seconds * 7)); tilt += (0.12 * ride.lean - tilt) * (1 - Math.exp(-seconds * 6));
  const forward = mix([Math.cos(turn), ahead], [Math.sin(turn), right]), side = mix([Math.cos(turn), right], [-Math.sin(turn), ahead]), near = low() || touch() ? 0.96 : 0.85, middle = near * ride.x + (1 - near) * along(ride, s); // less room between thumb and phone, so it follows closer
  wide += (58 + 1.7 * ride.v - wide) * (1 - Math.exp(-seconds * 3)); if (Math.abs(eyes.fov - wide) > 0.02) { eyes.fov = wide; eyes.updateProjectionMatrix(); } // faster looks faster
  lane += ((ride.way === 2 && ride.fork === 0 ? 1.1 : 0) - lane) * (1 - Math.exp(-seconds * 2)); // beside the trucks the eye goes to the edge, or each one hides the bicycle
  const jolt = 0.13 * world.shake * Math.sin(now * 71), rattle = 0.1 * world.shake * Math.sin(now * 53);
  eyes.position.copy(V(mix([1, place(s, middle, 0)], [-5.6, forward], [3.1 + jolt, up], [rattle + lane, side]))); eyes.up.copy(V(mix([Math.cos(tilt), up], [Math.sin(tilt), side]))); eyes.lookAt(V(mix([1, place(s, middle, 1.35)], [4.5, forward]))); eyes.updateMatrixWorld();
  const p = phone(ride); lens.position.copy(V(p.eye)); const m = new THREE.Matrix4().makeBasis(V(p.right), V(p.up), V(p.look).negate()); lens.quaternion.setFromRotationMatrix(m); lens.updateMatrixWorld();
  if (!$("bubble").hidden) { const [x, y] = at(2.5); $("bubble").style.translate = `calc(${x.toFixed(0)}px - 50%) calc(${y.toFixed(0)}px - 100%)`; }
  const w = pageWide(), h = pageHigh(), films = state === "ride" && !$("phone").classList.contains("dark"), half = quality.half || phoneOf(ride) === 1, wants = films && album.wants(ride, now) && !(ride.inPicture === "sunset" && world.sunHidden(ride, lens.position)); if (films && half) drawSlate(wants);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.shadowMap.needsUpdate = quality.shadows && !(films && half && odd); /* in the picture between two of the phone's */ renderer.info.autoReset = false; renderer.info.reset(); renderer.render(world.scene, eyes);
  if (!films) return;
  const y = h - frame.y - frame.h; renderer.setScissorTest(true); renderer.setScissor(frame.x, y, frame.w, frame.h); renderer.setViewport(frame.x, y, frame.w, frame.h); renderer.clear(); if (half) renderer.render(slate.scene, slate.camera); else renderer.render(world.scene, lens); renderer.setScissorTest(false);
  if (wants) { const k = renderer.getPixelRatio(); album.take(ride, canvas, frame.x * k, frame.y * k, frame.w * k, frame.h * k, now); }
}

const SHORTEST = 10.5; // milliseconds between two pictures on a phone: every second one of 120, all of 60 and 90
function tick(ms) {
  requestAnimationFrame(tick);
  if (ms - last * 1000 < SHORTEST && device() === "touch") return; // a phone with 120 pictures a second is hot after five minutes, and then every third one is late
  const began = performance.now(), now = ms / 1000, seconds = last ? Math.max(0, now - last) : 0; last = now; hands.poll();
  if (state === "start") {
    const woke = hands.woke(); hands.take(); hands.shouted(); showStart();
    if (bot || (woke && getComputedStyle($("sideways")).display === "none")) begin(asked(), "first"); // the first press starts and is no push
  } else if (state === "ride") {
    const pushes = hands.take(), voice = hands.shouted();
    if (globalThis.streamRide.hold) return draw(0, now); // the page test holds the ride still for a picture
    if (paused) { if (pushes.length) { paused = false; page.classList.remove("paused"); sound.start(); } } else {
      run.give(pushes, voice); for (let n = 0; n < speed; n++) between = run(seconds);
      if (seconds) count(seconds);
      show(now); if (ride.over) finish();
    }
  } else { hands.woke(); hands.shouted(); if (hands.take().length && hands.now.device === "gamepad") onward("pedal"); }
  draw(paused ? 0 : Math.min(seconds, 0.05), now); worked = performance.now() - began;
}

// ?bot=both|calm|wild|loud|road|phone rides by itself, for the page test and its pictures; ?speed=4 goes faster. The copy for a site has no bots.
let robot = null; const speed = Math.min(12, Math.max(1, Math.round(Number(ask.get("speed")) || 1)));
if (LOGS && ["both", "calm", "danger", "wild", "loud", "road", "phone", "hand", "hand left"].includes(ask.get("bot"))) { bot = ask.get("bot"); const { person } = await import("./bots.js"); robot = (r, seed) => person(r, seed, bot); }
world.reset(ride); if (drawing === "low") drawAt(LEAST); speak(); size(); showStart();
globalThis.streamRide = { hold: false, quality, drawAt, hands, world, renderer, eyes, lens, get drawn() { return renderer.info.render; }, paint: () => draw(0, performance.now() / 1000), get ride() { return ride; }, get state() { return state; }, get paused() { return paused; }, get log() { return log; }, get frame() { return frame; }, get bike() { return at(0.9); }, get pictures() { return ended?.pictures; } };
requestAnimationFrame(tick);

