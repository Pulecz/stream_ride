
// PLACEHOLDER tones, made in code. People make the real sounds (D-018). M turns them off.
export function makeSound(quiet = false) {
  let air = null, out = null, noise = null;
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
    tick: () => tone(1500, 1500, 0.03, 0.06, "square"),
    push: (e) => { tone(e.side < 0 ? 210 : 260, e.side < 0 ? 190 : 235, 0.07, 0.12, "triangle"); },
    fall: () => { tone(900, 160, 0.95, 0.22); rush(500, 0.35, 0.7, 0.9); tone(90, 50, 0.3, 0.5, "sine", 0.9); for (let i = 0; i < 4; i++) rush(1400 + 500 * i, 0.09, 0.35, 1.05 + 0.13 * i); },
    bump: () => tone(110, 55, 0.18, 0.5), splash: () => rush(1800, 0.5, 0.6), nudge: (e) => (e.kind === "goat" ? tone(420, 330, 0.35, 0.2, "sawtooth") : tone(520, 700, 0.15, 0.2)),
    scream: (e) => { for (const f of [1, 1.5, 2.02]) { tone(430 * f, 720 * f, 0.18, 0.13, "sawtooth"); tone(720 * f, 380 * f, 0.4, 0.13, "sawtooth", 0.17); } rush(1500, 0.45, 0.25 + 0.2 * (e.loud ?? 0)); },
    thanks: () => { [660, 880, 1100].forEach((f, i) => tone(f, f * 1.01, 0.16, 0.2, "triangle", i * 0.09)); },
    brake: (e) => { tone(1750, 1250, 0.35, 0.05 + 0.012 * e.v, "sawtooth"); tone(1790, 1300, 0.35, 0.05, "square"); },
    barrier: () => { for (let i = 0; i < 9; i++) tone(i % 2 ? 1175 : 988, i % 2 ? 1160 : 975, 0.2, 0.16, "triangle", 0.24 * i); }, train: () => { for (const f of [311, 370, 466]) { tone(f, f * 0.99, 0.35, 0.12, "sawtooth"); tone(f, f * 0.98, 0.9, 0.14, "sawtooth", 0.45); } for (let i = 0; i < 16; i++) rush(140 + 30 * (i % 2), 0.16, 0.8, 0.3 + 0.12 * i); },
    rings: () => { for (let i = 0; i < 6; i++) tone(2350, 2300, 0.12, 0.14, "triangle", 0.075 * i); }, waves: () => { for (let i = 0; i < 2; i++) tone(2350, 2300, 0.12, 0.12, "triangle", 0.11 * i); }, ate: () => { for (let i = 0; i < 3; i++) rush(700 + 350 * i, 0.16, 0.4, 0.17 * i); tone(260, 520, 0.18, 0.2, "sine", 0.55); },
    away: () => tone(700, 500, 0.12, 0.18, "square"), cloud: () => { tone(120, 58, 0.75, 0.5, "sawtooth"); rush(260, 0.8, 0.5); tone(95, 130, 0.2, 0.35, "sawtooth", 0.8); }, got: () => { [784, 988, 1319, 1568].forEach((f, i) => tone(f, f, 0.12, 0.2, "triangle", i * 0.07)); },
    act: (e) => { if (e.what === "toilet") { tone(75, 48, 0.5, 0.6, "sawtooth"); tone(62, 85, 0.4, 0.5, "sawtooth", 0.45); return; } if (e.what === "ufo") { for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 940, i % 2 ? 940 : 620, 0.28, 0.13, "sine", 0.27 * i); return; } if (e.what === "rocket") { rush(180, 5, 0.9, 1.3); tone(60, 150, 5, 0.35, "sawtooth", 1.3); return; } if (e.what === "wind") { rush(600, 5.5, 0.35); rush(900, 3, 0.3, 1.5); return; } if (e.what === "sheep") { for (const w of [0, 0.45, 0.7]) { tone(390 - 60 * w, 350 - 60 * w, 0.32, 0.15, "sawtooth", w); } return; }
      if (e.what === "gift") [1320, 1760, 1320, 2100].forEach((f, i) => tone(f, f, 0.09, 0.16, "square", i * 0.07)); else if (e.what === "rain") rush(900, 1.6, 0.35); else if (e.what !== "rider") { tone(180, 90, 0.16, 0.5); tone(180, 90, 0.16, 0.5, "sine", 0.2); } },
    "act over": (e) => { if (e.done && !["gift", "rain", "rider"].includes(e.what)) [523, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 0.2, "triangle", i * 0.08)); else if (!e.done && e.what === "gift") tone(330, 200, 0.4, 0.16, "sawtooth"); },
    honk: () => { for (const f of [233, 294]) { tone(f, f * 0.99, 0.22, 0.16, "sawtooth"); tone(f, f * 0.98, 0.55, 0.18, "sawtooth", 0.3); } rush(220, 1.4, 0.5, 0.2); },
    fork: () => { [659, 523, 659].forEach((f, i) => tone(f, f, 0.12, 0.2, "triangle", i * 0.13)); }, way: (e) => { if (e.way === 2) { tone(196, 98, 0.8, 0.3, "sawtooth"); rush(300, 0.9, 0.5); } else { tone(523, 659, 0.2, 0.2, "triangle"); } },
    wind: (e) => { rush(2300 + 60 * e.n, 0.17, 0.55); tone(150 + 12 * e.n, 260 + 14 * e.n, 0.14, 0.12, "sawtooth"); }, mended: (e) => { if (e.whole) { rush(3200, 0.08, 0.7); [523, 784].forEach((f, i) => tone(f, f, 0.14, 0.2, "triangle", 0.1 + i * 0.09)); } else tone(300, 240, 0.25, 0.2, "triangle"); }, "comes off": () => { rush(2600, 0.3, 0.5); for (let i = 0; i < 4; i++) tone(900 - 130 * i, 500, 0.08, 0.2, "square", 0.2 + 0.14 * i); },
    phone: () => { tone(330, 330, 0.12, 0.2, "square"); tone(494, 494, 0.2, 0.2, "square", 0.14); }, flag: () => { [523, 784].forEach((f, i) => tone(f, f, 0.16, 0.22, "triangle", i * 0.12)); }, rescue: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.13, 0.22, "triangle", i * 0.08)); },
    cheek: () => tone(240, 170, 0.25, 0.14, "square"), rider: () => { tone(520, 420, 0.3, 0.2, "sawtooth"); tone(90, 60, 0.12, 0.5); }, "rider left": () => tone(420, 820, 0.45, 0.2, "sawtooth"), runs: (e) => tone(e.kind === "goat" ? 560 : 900, e.kind === "goat" ? 400 : 1300, 0.22, 0.16, "sawtooth"),
    picture: (e) => { if (e.kind !== "crash") tone(880, 1320, 0.09, 0.1); }, selfie: () => { tone(1040, 1050, 0.12, 0.2); tone(1560, 1570, 0.2, 0.2, "sine", 0.1); },
    "dead air": () => rush(3000, 0.3, 0.2), back: () => tone(500, 1000, 0.15, 0.15),
    over: (e) => { if (e.why === "arrived") for (let i = 0; i < 9; i++) { tone(500, 1400, 0.3, 0.05, "sine", 0.5 * i); rush(900 + 200 * (i % 3), 0.5, 0.5, 0.3 + 0.5 * i); } (e.why === "arrived" ? [523, 659, 784, 1047] : [392, 330, 262]).forEach((f, i) => tone(f, f, 0.3, 0.22, "triangle", i * 0.14)); },
  };
  return { start, hear: (event) => play[event.type]?.(event), stop: () => air?.suspend?.(), toggle: () => { quiet = !quiet; if (out) out.gain.value = quiet ? 0 : 0.35; return quiet; }, get quiet() { return quiet; } };
}

