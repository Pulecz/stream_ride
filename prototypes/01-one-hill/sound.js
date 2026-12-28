
// PLACEHOLDER tones, made in code. People make the real sounds (D-018). M turns them off.
export function makeSound() {
  let air = null, out = null, noise = null, quiet = false;
  const start = () => { // a browser lets a page sound only after a hand did something
    if (air) { air.resume?.(); return; }
    const Air = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!Air) return;
    air = new Air(); out = air.createGain(); out.gain.value = quiet ? 0 : 0.35; out.connect(air.destination);
    noise = air.createBuffer(1, air.sampleRate, air.sampleRate); const d = noise.getChannelData(0); let a = 7; for (let i = 0; i < d.length; i++) { a = (Math.imul(a, 1103515245) + 12345) >>> 0; d[i] = a / 2147483648 - 1; }
  };
  const tone = (from, to, long, loud = 0.3, type = "sine", wait = 0) => {
    if (!air) return; const o = air.createOscillator(), g = air.createGain(), t = air.currentTime + wait;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + long);
    o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.02);
  };
  const rush = (pitch, long, loud = 0.4, wait = 0) => {
    if (!air) return; const s = air.createBufferSource(), f = air.createBiquadFilter(), g = air.createGain(), t = air.currentTime + wait;
    s.buffer = noise; s.loop = true; f.type = "bandpass"; f.frequency.value = pitch; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.001, t + long); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + long);
  };
  const play = {
    push: (e) => { tone(e.side < 0 ? 210 : 260, e.side < 0 ? 190 : 235, 0.07, 0.12, "triangle"); },
    refused: () => tone(120, 90, 0.05, 0.06, "square"),
    fall: () => { tone(900, 160, 0.95, 0.22); rush(500, 0.35, 0.7, 0.9); tone(90, 50, 0.3, 0.5, "sine", 0.9); for (let i = 0; i < 4; i++) rush(1400 + 500 * i, 0.09, 0.35, 1.05 + 0.13 * i); },
    bump: () => tone(110, 55, 0.18, 0.5), splash: () => rush(1800, 0.5, 0.6), nudge: (e) => (e.kind === "goat" ? tone(420, 330, 0.35, 0.2, "sawtooth") : tone(520, 700, 0.15, 0.2)),
    picture: (e) => { if (e.kind !== "crash") tone(880, 1320, 0.09, 0.1); }, selfie: () => { tone(1040, 1050, 0.12, 0.2); tone(1560, 1570, 0.2, 0.2, "sine", 0.1); },
    "dead air": () => rush(3000, 0.3, 0.2), back: () => tone(500, 1000, 0.15, 0.15),
    over: (e) => (e.why === "arrived" ? [523, 659, 784, 1047] : [392, 330, 262]).forEach((f, i) => tone(f, f, 0.3, 0.22, "triangle", i * 0.14)),
  };
  return { start, hear: (event) => play[event.type]?.(event), stop: () => air?.suspend?.(), toggle: () => { quiet = !quiet; if (out) out.gain.value = quiet ? 0 : 0.35; return quiet; } };
}

