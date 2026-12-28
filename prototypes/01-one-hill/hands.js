
// Three kinds of hands, one result: pushes since the last look, and where the phone is aimed (D-008, D-010).
// The first device that does something is the device of this start screen; the game never changes it during a ride.
import { AIM } from "./rules.js";

const REACH = 2.3; // radians to the side at the edge of the window, and at the end of the stick
const TOUCH = 0.0085; // radians for a pixel of the thumb
const KEYS = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
const PADS = { 4: -1, 6: -1, 5: 1, 7: 1 }; // shoulder buttons and triggers

export function makeHands(target, onPush = () => {}) {
  const now = { device: null, yaw: 0, pitch: 0, tried: { left: false, right: false, aim: false }, padName: "" };
  let pushes = [], locked = false, aimedFrom = null; const held = {}, thumbs = new Map();
  const use = (device) => {
    if (now.device === device) return true;
    if (locked) return false;
    now.device = device; now.tried = { left: false, right: false, aim: false }; now.yaw = now.pitch = 0; aimedFrom = null; return true;
  };
  const push = (device, side) => { if (!use(device)) return; pushes.push(side); now.tried[side < 0 ? "left" : "right"] = true; onPush(side); };
  const limit = () => { now.yaw = Math.min(AIM.yaw, Math.max(-AIM.yaw, now.yaw)); now.pitch = Math.min(AIM.up, Math.max(-AIM.down, now.pitch)); };

  addEventListener("keydown", (e) => { const side = KEYS[e.code]; if (!side || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) push("keys", side); });
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || (now.device && now.device !== "keys")) return;
    const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
    if (!use("keys")) return;
    aimedFrom ??= [x, y]; if (Math.hypot(x - aimedFrom[0], y - aimedFrom[1]) > 0.2) now.tried.aim = true;
    now.yaw = Math.sign(x) * Math.abs(x) ** 1.15 * REACH; now.pitch = -y * 0.85; limit();
  });

  // Touch: the left part of the screen is two pedals, the rest aims. Every finger is followed by itself.
  const side = (x) => (x < innerWidth * 0.2 ? -1 : x < innerWidth * 0.42 ? 1 : 0);
  target.addEventListener("touchstart", (e) => {
    if (e.target.closest?.("button")) return;
    e.preventDefault(); // else the browser waits whether this becomes a scroll or a double tap
    for (const t of e.changedTouches) { const s = side(t.clientX); if (s) { thumbs.set(t.identifier, null); push("touch", s); } else if (use("touch")) thumbs.set(t.identifier, [t.clientX, t.clientY]); }
  }, { passive: false });
  target.addEventListener("touchmove", (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const from = thumbs.get(t.identifier); if (!from || now.device !== "touch") continue;
      const dx = t.clientX - from[0], dy = t.clientY - from[1]; thumbs.set(t.identifier, [t.clientX, t.clientY]);
      now.yaw += dx * TOUCH; now.pitch -= dy * TOUCH; limit(); if (Math.abs(now.yaw) + Math.abs(now.pitch) > 0.25) now.tried.aim = true;
    }
  }, { passive: false });
  for (const end of ["touchend", "touchcancel"]) target.addEventListener(end, (e) => { for (const t of e.changedTouches) thumbs.delete(t.identifier); });

  const poll = () => { // every gamepad, since the first in the list need not be the one in the hand
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad?.connected) continue;
      for (const [button, s] of Object.entries(PADS)) {
        const key = `${pad.index}:${button}`, down = pad.buttons[button]?.pressed ?? false;
        if (down && !held[key]) { push("gamepad", s); if (now.device === "gamepad") { now.padIndex = pad.index; now.padName = pad.id.slice(0, 60); } }
        held[key] = down;
      }
      const start = pad.buttons[0]?.pressed || pad.buttons[9]?.pressed; if (start && !held[`${pad.index}:start`]) now.onStart?.(); held[`${pad.index}:start`] = start;
      if (now.device !== "gamepad" || pad.index !== now.padIndex) continue;
      const x = pad.axes[2] ?? 0, y = pad.axes[3] ?? 0, far = Math.hypot(x, y), use2 = far < 0.14 ? 0 : (Math.min(1, far) - 0.14) / 0.86 / far;
      now.yaw = x * use2 * REACH; now.pitch = -y * use2 * AIM.up; limit(); if (far > 0.5) now.tried.aim = true;
    }
  };
  return {
    now, poll, lock(on) { locked = on; },
    take() { const all = pushes; pushes = []; return all; },
    ready: () => now.tried.left && now.tried.right && now.tried.aim,
    again() { now.tried = { left: false, right: false, aim: false }; now.device = null; },
  };
}

