
// Three kinds of hands, one result: pushes since the last look, where the phone is aimed, and whether the brake is held (D-008, D-010, D-026).
// The first device that does something starts the first ride; from the first push of a ride on it stays with the hands that pushed.
import { pageHigh, pageWide } from "./device.js";
import { AIM } from "./rules.js";

const REACH = 2.3; // radians to the side at the edge of the window, and at the end of the stick
const TOUCH = 0.0085; // radians for a pixel of the thumb
const KEYS = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
const PADS = { 4: -1, 6: -1, 5: 1, 7: 1 }; // shoulder buttons and triggers
const SHOUTS = [0, 11], OTHER = 3; // the lower button, and the right stick pressed; the upper button, at the end only
const BRAKES = ["KeyS", "ArrowDown"], NUMBERS = ["Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3"]; // these choose the level, and start nothing
const CROSS = { 14: -1, 15: 1 }; // left and right on the cross of a gamepad: the level, where nobody rides

export function makeHands(target, onPush = () => {}, onVoice = () => {}, onBrake = () => {}) {
  const now = { device: null, yaw: 0, pitch: 0, brake: false, padName: "" };
  let pushes = [], shouts = 0, locked = false, rides = false, woke = false; const held = {}, thumbs = new Map(), squeezes = new Set(); // every key, finger and stick that holds the brake
  const use = (device) => {
    if (now.device === device) return true;
    if (locked) return false;
    now.device = device; now.yaw = now.pitch = 0; return true;
  };
  const push = (device, side) => { if (!use(device)) return; woke = true; locked = rides; pushes.push(side); onPush(side); };
  const voice = (device) => { if (!use(device)) return; woke = true; shouts += 1; onVoice(); };
  const squeeze = (device, what, on) => {
    if (on ? !use(device) : !squeezes.has(what)) return;
    if (on) { squeezes.add(what); woke = true; } else squeezes.delete(what);
    if (now.brake !== squeezes.size > 0) onBrake(now.brake = squeezes.size > 0);
  };
  const letGo = () => { squeezes.clear(); if (now.brake) onBrake(now.brake = false); };
  const limit = () => { now.yaw = Math.min(AIM.yaw, Math.max(-AIM.yaw, now.yaw)); now.pitch = Math.min(AIM.up, Math.max(-AIM.down, now.pitch)); };

  addEventListener("keydown", (e) => { if (e.code !== "Space") return; e.preventDefault(); if (!e.repeat) voice("keys"); });
  addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0 && !e.target.closest?.("button, a, textarea")) voice("keys"); });
  addEventListener("keydown", (e) => { const side = KEYS[e.code]; if (!side || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) push("keys", side); });
  addEventListener("keydown", (e) => { if (!BRAKES.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) squeeze("keys", e.code, true); });
  addEventListener("keydown", (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ["Tab", "KeyM", "Escape", ...NUMBERS].includes(e.code) || /^F\d|Shift|Control|Alt|Meta/.test(e.code) || e.target.closest?.("button, a") || !use("keys")) return; woke = true; }); // any key at all starts the first ride
  addEventListener("keyup", (e) => { if (BRAKES.includes(e.code)) squeeze("keys", e.code, false); });
  addEventListener("blur", letGo); // a key let go in another window is never heard of
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || (now.device && now.device !== "keys")) return;
    const x = (e.clientX / pageWide()) * 2 - 1, y = (e.clientY / pageHigh()) * 2 - 1;
    if (!use("keys")) return;
    now.yaw = Math.sign(x) * Math.abs(x) ** 1.15 * REACH; now.pitch = -y * 0.85; limit();
  });

  // Touch: the left part of the screen is two pedals, the rest aims. Every finger is followed by itself.
  const side = (x) => (x < pageWide() * 0.2 ? -1 : x < pageWide() * 0.42 ? 1 : 0), theirs = (e) => e.target.closest?.("button, a, textarea, #trouble");
  // Where nobody rides the fingers belong to the browser, which enlarges the page with two of them (D-065). Only a tap of one finger counts there.
  const STILL = 12; let tap = null; // pixels; where the one finger went down
  target.addEventListener("touchstart", (e) => {
    if (!rides) { tap = e.touches.length === 1 && !theirs(e) ? [e.touches[0].clientX, e.touches[0].clientY] : null; return; }
    if (theirs(e)) return;
    e.preventDefault(); // else the browser waits whether this becomes a scroll or a double tap
    if (e.target.closest?.("#voice")) { voice("touch"); return; }
    if (e.target.closest?.("#brake")) { for (const t of e.changedTouches) squeeze("touch", t.identifier, true); return; }
    for (const t of e.changedTouches) { const s = side(t.clientX); if (s) { thumbs.set(t.identifier, null); push("touch", s); } else if (use("touch")) { woke = true; thumbs.set(t.identifier, [t.clientX, t.clientY]); } }
  }, { passive: false });
  target.addEventListener("touchmove", (e) => {
    if (!rides) { const [t] = e.touches; if (tap && Math.hypot(t.clientX - tap[0], t.clientY - tap[1]) > STILL) tap = null; return; }
    if (theirs(e)) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      const from = thumbs.get(t.identifier); if (!from || now.device !== "touch") continue;
      const dx = t.clientX - from[0], dy = t.clientY - from[1]; thumbs.set(t.identifier, [t.clientX, t.clientY]);
      now.yaw += dx * TOUCH; now.pitch -= dy * TOUCH; limit();
    }
  }, { passive: false });
  for (const end of ["touchend", "touchcancel"]) target.addEventListener(end, (e) => {
    for (const t of e.changedTouches) { thumbs.delete(t.identifier); squeeze("touch", t.identifier, false); }
    if (tap && !rides && end === "touchend" && use("touch")) woke = true; tap = null;
  });

  const poll = () => { // every gamepad, since the first in the list need not be the one in the hand
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad?.connected) continue;
      for (const [button, s] of Object.entries(PADS)) {
        const key = `${pad.index}:${button}`, down = pad.buttons[button]?.pressed ?? false;
        if (down && !held[key]) { push("gamepad", s); if (now.device === "gamepad") { now.padIndex = pad.index; now.padName = pad.id.slice(0, 60); } }
        held[key] = down;
      }
      for (const button of [...SHOUTS, 9]) {
        const key = `${pad.index}:${button}`, down = pad.buttons[button]?.pressed ?? false;
        if (down && !held[key]) { if (button !== 9) { voice("gamepad"); if (now.device === "gamepad") { now.padIndex = pad.index; now.padName = pad.id.slice(0, 60); } } if (button !== 11) now.onStart?.(); }
        held[key] = down;
      }
      for (const [button, s] of Object.entries(CROSS)) { const key = `${pad.index}:${button}`, down = pad.buttons[button]?.pressed ?? false; if (down && !held[key]) now.onLevel?.(s); held[key] = down; }
      const upper = `${pad.index}:${OTHER}`, on = pad.buttons[OTHER]?.pressed ?? false; if (on && !held[upper]) now.onOther?.(); held[upper] = on;
      const pulls = (pad.axes[1] ?? 0) > 0.5 || (pad.buttons[13]?.pressed ?? false), brakes = `pad${pad.index}`;
      if (pulls !== squeezes.has(brakes)) { squeeze("gamepad", brakes, pulls); if (pulls && now.device === "gamepad") { now.padIndex = pad.index; now.padName = pad.id.slice(0, 60); } }
      if (now.device !== "gamepad" || pad.index !== now.padIndex) continue;
      const x = pad.axes[2] ?? 0, y = pad.axes[3] ?? 0, far = Math.hypot(x, y), use2 = far < 0.14 ? 0 : (Math.min(1, far) - 0.14) / 0.86 / far;
      now.yaw = x * use2 * REACH; now.pitch = -y * use2 * AIM.up; limit();
    }
  };
  return {
    now, poll, /** on: a ride begins. */
    lock(on) { rides = on; locked = false; },
    take() { const all = pushes; pushes = []; return all; },
    shouted() { const any = shouts > 0; shouts = 0; return any; },
    /** Whether anything was pressed or touched since the last look. */
    woke() { const any = woke; woke = false; return any; },
  };
}

