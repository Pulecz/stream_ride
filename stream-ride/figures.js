// Everybody and everything on the planet, made of balls, boxes and sticks. Placeholders for what people make (D-018).
// Forward is -z. A part with a name moves by itself; world.js moves it.
import * as THREE from "./vendor/three/three.module.js";
import { at, bake, ball, box, disc, group, lit, melted, named, ring, shape, stick } from "./look.js";
import { ROAD, TRAIN } from "./rules.js";

const C = { white: 0xfaf6ea, cream: 0xe8dcc0, dark: 0x2c2c3a, horn: 0xcaa977, skin: 0xf1bf98, red: 0xe8483f, yellow: 0xffc43d, blue: 0x3f74c9, teal: 0x2fa8a0, pink: 0xf07fae, wood: 0xa86f45, metal: 0xaab4c4, leaf: 0x55b04f };
const cone = (r, h, color, sides = 12, ink = undefined) => shape(new THREE.ConeGeometry(r, h, sides), color, ink);
const eyes = (x, y, z, r = 0.06) => [-1, 1].flatMap((side) => [at(ball(r, 0xffffff, 1, 1, 1, 0.008), side * x, y, z), at(ball(r * 0.55, 0x1d1a24, 1, 1, 1, 0), side * x * 1.04, y, z - r * 0.72)]);
const blob = (r) => { const m = lit("blob", new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), 0x14301c, { transparent: true, opacity: 0.28, depthWrite: false }); m.position.y = 0.09; return m; }; // the shadow of a device that draws none
const bar = (from, to, r, color) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), m = stick(r, a.distanceTo(b), color); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); return m; };

const goat = () => {
  const horn = (side) => group(at(stick(0.055, 0.2, C.horn, 0.045), side * 0.1, 0.25, 0.02, 0.35, 0, -side * 0.2), at(stick(0.045, 0.2, C.horn, 0.015), side * 0.14, 0.41, 0.12, 1, 0, -side * 0.25));
  const head = named("head", {}, at(ball(0.2, C.white, 0.9, 1, 1.05), 0, 0.02, 0), at(ball(0.14, C.cream, 0.95, 0.8, 1.2), 0, -0.07, -0.2), at(ball(0.03, 0xe48a8a, 1.3, 0.8, 1, 0), 0, -0.02, -0.36), at(cone(0.06, 0.22, C.cream, 8), 0, -0.24, -0.2, Math.PI),
    ...eyes(0.1, 0.09, -0.15, 0.065), at(ball(0.1, C.cream, 1.5, 0.35, 0.6), -0.26, 0.04, 0.02, 0, 0, 0.4), at(ball(0.1, C.cream, 1.5, 0.35, 0.6), 0.26, 0.04, 0.02, 0, 0, -0.4), horn(-1), horn(1));
  head.position.set(0, 1.08, -0.52);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => { const leg = named("leg", { phase: i % 3 ? 1.57 : -1.57 }, at(stick(0.06, 0.54, C.cream, 0.085), 0, -0.14, 0), at(ball(0.13, C.white, 0.8, 1, 1), 0, 0.07, 0), at(box(0.13, 0.12, 0.15, C.dark), 0, -0.42, -0.01)); /* the leg begins inside the body: it once began 3 cm below it */ leg.position.set(a * 0.17, 0.5, b * 0.3); return leg; });
  return group(blob(0.62), at(ball(0.36, C.white, 0.85, 0.85, 1.45), 0, 0.72, 0.02), at(ball(0.2, C.white, 0.9, 1.3, 0.9), 0, 0.92, -0.38, -0.5), at(ball(0.09, C.white, 0.8, 1.4, 0.8), 0, 0.98, 0.52, 0.5), head, ...legs);
};

const sheep = () => {
  const wool = [[0, 0.68, 0.02, 0.4], [-0.2, 0.74, -0.2, 0.24], [0.2, 0.74, -0.2, 0.24], [-0.22, 0.72, 0.24, 0.24], [0.22, 0.72, 0.24, 0.24], [0, 0.94, -0.12, 0.24], [0, 0.94, 0.2, 0.24], [0, 0.76, 0.42, 0.2]].map(([x, y, z, r]) => at(ball(r, 0xfffdf4), x, y, z));
  const head = named("head", {}, at(ball(0.16, 0x3b3444, 0.85, 1, 1.25), 0, 0, -0.08), at(ball(0.13, 0xfffdf4, 1.1, 0.8, 1), 0, 0.14, 0.02), ...eyes(0.09, 0.05, -0.2, 0.05), at(ball(0.07, 0x3b3444, 1.6, 0.5, 0.7), -0.19, 0.03, 0.03), at(ball(0.07, 0x3b3444, 1.6, 0.5, 0.7), 0.19, 0.03, 0.03)); head.position.set(0, 0.86, -0.5);
  const pair = (side) => named("leg", { phase: side * 1.57 }, at(stick(0.05, 0.36, 0x3b3444), -0.16, -0.16, side * 0.2), at(stick(0.05, 0.36, 0x3b3444), 0.16, -0.16, -side * 0.2)); const a = pair(1), b = pair(-1); a.position.y = b.position.y = 0.42;
  return group(blob(0.6), ...wool, head, a, b);
};

const CLOTHES = [[0xf07fae, 0x6b3f2a, C.yellow], [0x46a5e0, 0x2c2430, C.red], [0x7bc950, 0xd98b3a, 0x7a5bd0], [0xffb03b, 0x8c2f39, C.teal]];
const person = ([shirt, hair, hat], up) => {
  const arm = (side) => { const a = named("arm", { side }, at(stick(0.075, 0.5, shirt, 0.085), 0, 0.24, 0), at(ball(0.085, C.skin), 0, 0.54, 0), ...(side > 0 && up ? [at(box(0.2, 0.34, 0.045, C.dark, 0.012), 0, 0.76, -0.04), at(box(0.16, 0.28, 0.012, 0x9fe0ff, 0), 0, 0.76, -0.068)] : [])); a.position.set(side * 0.29, 1.2, 0); return a; };
  return [at(stick(0.095, 0.5, 0x38507a), -0.13, 0.32, 0), at(stick(0.095, 0.5, 0x38507a), 0.13, 0.32, 0), at(ball(0.11, C.white, 0.85, 0.6, 1.35), -0.13, 0.07, -0.05), at(ball(0.11, C.white, 0.85, 0.6, 1.35), 0.13, 0.07, -0.05),
    at(stick(0.29, 0.7, shirt, 0.2), 0, 0.92, 0), at(ball(0.205, shirt, 1, 0.5, 1), 0, 1.27, 0), at(ball(0.28, C.skin), 0, 1.6, 0), at(ball(0.3, hair, 1.02, 0.95, 0.95), 0, 1.69, 0.08), at(stick(0.24, 0.17, hat, 0.2), 0, 1.93, 0.02), at(stick(0.38, 0.05, hat, 0.3), 0, 1.84, 0.02),
    ...eyes(0.1, 1.62, -0.235, 0.05), at(ball(0.07, 0xa8323c, 1.2, 0.7, 0.4, 0), 0, 1.49, -0.25), at(ball(0.045, 0xff9d8f, 1, 0.7, 0.4, 0), -0.18, 1.52, -0.21), at(ball(0.045, 0xff9d8f, 1, 0.7, 0.4, 0), 0.18, 1.52, -0.21), arm(-1), arm(1)];
};
const fan = (kind) => group(blob(0.5), ...person(CLOTHES[kind % 4], true));

const scooter = () => {
  const wheel = (z) => named("wheel", {}, at(ring(0.2, 0.075, C.dark), 0, 0, 0, 0, Math.PI / 2), at(stick(0.1, 0.09, C.metal), 0, 0, 0, 0, 0, Math.PI / 2)), front = wheel(), back = wheel(); front.position.set(0, 0.27, -0.72); back.position.set(0, 0.27, 0.55);
  const [, , , , ...body] = person(CLOTHES[2], true), rider = group(...body.filter((o) => !o.name)); rider.position.set(0, 0.02, 0.18);
  const arms = body.filter((o) => o.name); for (const a of arms) { a.position.y += 0.02; a.position.z += 0.18; }
  return group(blob(0.8), front, back, at(ball(0.3, 0xff7b54, 0.8, 0.85, 1.35), 0, 0.58, 0.42), at(box(0.46, 0.08, 0.7, 0xff7b54), 0, 0.36, -0.12), at(box(0.44, 0.66, 0.08, 0xff7b54), 0, 0.7, -0.5, -0.22), at(ball(0.12, 0xfff3b0), 0, 1.0, -0.62), at(box(0.34, 0.1, 0.56, C.dark), 0, 0.86, 0.36), bar([-0.32, 1.08, -0.5], [0.32, 1.08, -0.5], 0.03, C.metal), bar([0, 0.4, -0.68], [0, 1.08, -0.5], 0.035, C.metal),
    at(ball(0.1, 0x38507a, 1, 1, 2.6), -0.15, 0.82, 0.02), at(ball(0.1, 0x38507a, 1, 1, 2.6), 0.15, 0.82, 0.02), at(stick(0.085, 0.42, 0x38507a), -0.15, 0.6, -0.2), at(stick(0.085, 0.42, 0x38507a), 0.15, 0.6, -0.2), rider, ...arms);
};

const soup = () => {
  const steam = [0, 1, 2].map((i) => { const puff = lit("steam", new THREE.SphereGeometry(0.12, 10, 8), 0xffffff, { transparent: true, opacity: 0.6 }); puff.userData.i = i; return puff; });
  const cloth = []; for (let i = 0; i < 8; i++) cloth.push(at(shape(new THREE.ConeGeometry(1.25, 0.6, 3, 1, true, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? C.white : C.red, 0), 0, 2.6, 0.1));
  const full = named("full", {}, at(stick(0.38, 0.03, 0xf0702e, 0.38, 0), 0, 1.01, 0), at(ball(0.085, 0xffd94a, 1, 0.7, 1, 0.01), 0.13, 1.03, 0.06), at(ball(0.07, C.leaf, 1, 0.7, 1, 0.01), -0.13, 1.03, -0.09), at(ball(0.06, C.white, 1, 0.7, 1, 0.01), 0.02, 1.03, -0.2));
  return group(blob(0.9), at(box(1.3, 0.1, 0.85, C.wood), 0, 0.7, 0), at(box(1.34, 0.34, 0.03, C.red), 0, 0.56, -0.43), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(box(0.09, 0.68, 0.09, C.wood), a * 0.55, 0.34, b * 0.34)),
    at(stick(0.24, 0.28, C.white, 0.44), 0, 0.88, 0), at(ring(0.43, 0.025, C.blue), 0, 0.98, 0, Math.PI / 2), at(stick(0.022, 0.6, C.wood), 0.24, 1.2, -0.1, 0, 0, -0.7), at(stick(0.022, 0.6, C.wood), 0.3, 1.18, -0.04, 0, 0, -0.7), at(stick(0.045, 2, C.wood), 0, 1.7, 0.36), ...cloth, at(ball(0.08, C.yellow), 0, 2.93, 0.1), full, ...steam);
};

const splash = (r, color, y, seed, n = 13) => { // an uneven round
  const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI, k = r * (1 + 0.16 * Math.sin(3 * a + seed) + 0.09 * Math.sin(5 * a + 2 * seed)); if (i) s.lineTo(k * Math.cos(a), k * Math.sin(a)); else s.moveTo(k, k * 0.09 * Math.sin(seed)); }
  return at(shape(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), color, 0), 0, y, 0);
};
const puddle = () => group(splash(1.24, 0x2b5f8f, 0.075, 1), splash(1.12, 0x4db4ee, 0.08, 1), splash(0.6, 0x9be0ff, 0.085, 2.2), at(splash(0.2, 0xffffff, 0.09, 4), -0.45, 0, -0.35));
const hole = () => group(splash(0.74, 0x8a6b4d, 0.075, 3), splash(0.58, 0x231a2c, 0.08, 3), splash(0.4, 0x120d18, 0.085, 2), at(ball(0.07, 0x9c8a78), 0.62, 0.1, 0.2), at(ball(0.05, 0x9c8a78), -0.55, 0.1, -0.35), at(ball(0.06, 0x9c8a78), 0.2, 0.1, -0.66));

// ---- the crossing and its train

const barrier = (side) => { // a post, its lights, and the pole that comes down over the whole road
  const x = side * (ROAD + 0.75), pole = named("pole", { side }, ...Array.from({ length: 7 }, (_, i) => at(box(0.82, 0.14, 0.09, i % 2 ? C.white : C.red, 0.014), -side * (0.45 + 0.8 * i), 0, 0)), at(box(0.5, 0.34, 0.2, C.dark), side * 0.3, 0, 0)); pole.position.set(x, 1.05, 0);
  const lamp = (y, i) => { const m = lit("lamp", new THREE.SphereGeometry(0.13, 12, 8), 0x5a1a1a); m.position.set(x + side * 0.32, y, -0.02); m.userData.i = i; return m; };
  return [at(stick(0.09, 3.1, C.white), x + side * 0.32, 1.5, 0.12), at(box(0.62, 1.02, 0.12, C.dark), x + side * 0.32, 2.35, 0.1), at(box(1.3, 0.2, 0.06, C.white), x + side * 0.32, 3.2, 0.05, 0, 0, 0.7), at(box(1.3, 0.2, 0.06, C.white), x + side * 0.32, 3.2, 0.03, 0, 0, -0.7), pole, lamp(2.6, 0), lamp(2.1, 1)];
};
const crossing = () => group(...barrier(1));
const beyond = () => { const g = group(...barrier(1)); g.rotation.y = Math.PI; return g; };
const wheels = (from, to, y, r = 0.36) => { const all = []; for (let z = from; z <= to; z += 1.35) for (const x of [-0.95, 0.95]) all.push(at(stick(r, 0.14, C.dark), x, y, z, 0, 0, Math.PI / 2), at(stick(r * 0.45, 0.17, C.metal), x, y, z, 0, 0, Math.PI / 2)); return all; };
const engine = () => group(at(box(2.1, 0.4, 6.4, C.dark), 0, 0.75, 0), ...wheels(-2.4, 2.4, 0.42), at(shape(new THREE.CylinderGeometry(0.95, 0.95, 3.9, 16), 0x2f8f6a), 0, 1.85, -1.1, Math.PI / 2), ...[-2.6, -1.4, -0.2].map((z) => at(ring(0.97, 0.05, C.yellow), 0, 1.85, z)), at(stick(0.24, 0.9, C.dark, 0.36), 0, 3.05, -2.3), at(ball(0.34, C.yellow, 1, 0.9, 1), 0, 2.85, -0.7), at(box(2.2, 2.1, 1.9, C.red), 0, 2.05, 1.9), at(box(2.6, 0.2, 2.4, C.dark), 0, 3.2, 1.9), at(box(2.24, 0.8, 1.1, 0xbfe9ff, 0), 0, 2.45, 1.85),
  at(stick(0.3, 0.1, 0xfff3b0), 0, 2.2, -3.1, Math.PI / 2), ...eyes(0.4, 2.0, -3.02, 0.24), at(ball(0.3, 0xa8323c, 1.4, 0.35, 0.3, 0.01), 0, 1.45, -3.05), at(cone(0.95, 0.7, C.red, 4), 0, 0.55, -3.35, -Math.PI / 2, Math.PI / 4));
const wagon = (color) => () => group(at(box(2, 0.3, 6.2, C.dark), 0, 0.75, 0), ...wheels(-2.4, 2.4, 0.42), at(box(2.3, 1.9, 6.2, color), 0, 1.85, 0), at(shape(new THREE.CylinderGeometry(1.3, 1.3, 6.4, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.45, 1), C.cream), 0, 2.8, 0), ...[-2.2, -0.75, 0.75, 2.2].flatMap((z) => [at(box(2.36, 0.85, 0.95, 0xfff0a8, 0.012), 0, 2.1, z)]), at(box(2.34, 0.16, 6.24, C.cream, 0), 0, 1.35, 0));

// ---- what flies

const ufo = () => {
  const glass = lit("glass", new THREE.SphereGeometry(1.05, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xa8f3ff, { transparent: true, opacity: 0.45 }); glass.position.y = 0.3;
  const beam = lit("beam", new THREE.CylinderGeometry(0.7, 2, 1, 18, 1, true).translate(0, -0.5, 0), 0xc9ff8a, { transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  const lights = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * Math.PI, m = lit("light", new THREE.SphereGeometry(0.17, 10, 8), 0xffe36b); m.position.set(2.05 * Math.cos(a), -0.05, 2.05 * Math.sin(a)); m.userData.i = i; return m; });
  const caught = named("caught", {}, ...goat().children.filter((o) => o.name !== "blob").map((o) => { o.name = ""; return o; }));
  return group(at(ball(2.4, 0xb9c3d9, 1, 0.24, 1, 0.05), 0, 0, 0), at(ball(1.5, 0x8a77d8, 1, 0.3, 1, 0.04), 0, -0.36, 0), at(ring(1.1, 0.1, 0x8a77d8), 0, 0.42, 0, Math.PI / 2), at(ball(0.42, 0x7fdc6a, 1, 1.15, 1), 0, 0.75, 0), ...eyes(0.17, 0.86, -0.36, 0.14), at(stick(0.02, 0.4, 0x7fdc6a), 0, 1.35, 0), at(ball(0.08, C.pink), 0, 1.58, 0), glass, beam, ...lights, caught);
};
const rocket = () => {
  const flame = named("flame", {}, at(cone(0.62, 2.6, 0xff8a2b, 12, 0), 0, -1.3, 0, Math.PI), at(cone(0.36, 1.7, 0xffe36b, 10, 0), 0, -0.85, 0, Math.PI)); flame.position.y = 0.9;
  const fins = [0, 1, 2].map((i) => { const a = (i / 3) * 2 * Math.PI; return at(box(0.14, 1.5, 1, C.red), 0.95 * Math.sin(a), 1.5, 0.95 * Math.cos(a), 0.35, a, 0, 0); });
  return group(at(stick(0.95, 4.6, C.white, 0.85, 0.05, 16), 0, 3.4, 0), at(shape(new THREE.SphereGeometry(0.86, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2.2, 1), C.red, 0.05), 0, 5.68, 0), at(ring(0.92, 0.07, C.red), 0, 2.2, 0, Math.PI / 2), at(ring(0.88, 0.07, C.blue), 0, 4.9, 0, Math.PI / 2), at(ball(0.42, C.metal, 1, 1, 0.35), 0, 4.1, -0.8), at(ball(0.32, 0x8fe3ff, 1, 1, 0.4, 0), 0, 4.1, -0.9), at(ball(0.42, C.metal, 1, 1, 0.35), 0, 4.1, 0.8), at(ball(0.32, 0x8fe3ff, 1, 1, 0.4, 0), 0, 4.1, 0.9), at(stick(0.6, 0.5, C.dark, 0.42), 0, 0.95, 0), ...fins, flame);
};

// ---- the hut, and the end of the road

const hut = () => { // the door is closed, whatever happens (D-027)
  const door = named("door", {}, at(box(0.95, 1.95, 0.09, 0x8fd3ff), 0, 1.12, -0.64), at(ball(0.05, C.metal), 0.34, 1.1, -0.72), at(ring(0.13, 0.03, C.white, 14), 0, 1.72, -0.69), at(ball(0.1, C.white, 0.55, 1, 0.2, 0), 0, 1.72, -0.7));
  return group(blob(1), at(box(1.35, 2.3, 1.25, 0x3a83c4), 0, 1.2, 0), at(box(1.5, 0.12, 1.4, C.dark), 0, 0.08, 0), at(ball(0.8, C.white, 1, 0.34, 0.95), 0, 2.38, 0), at(stick(0.06, 0.7, C.dark), 0.45, 2.7, 0.35), ...[0.5, 0.7].map((y) => at(box(0.5, 0.05, 0.03, 0x2a6296, 0), 0, y + 1.6, -0.635)), door);
};
const arch = () => {
  const flags = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) flags.push(at(box(0.6, 0.4, 0.3, (i + j) % 2 ? C.white : C.dark, j === 0 || j === 2 || i === 0 || i === 11 ? undefined : 0), (i - 5.5) * 0.6, 5.3 + 0.4 * j, 0));
  const column = (side) => [0, 1, 2, 3, 4, 5].map((i) => at(stick(0.32, 0.92, i % 2 ? C.white : C.red, 0.32), side * 3.7, 0.46 + 0.9 * i, 0));
  const balloons = [-1, 1].flatMap((side) => [[0, 6.6, C.yellow], [0.5, 6.2, C.pink], [-0.45, 6.25, C.teal]].map(([x, y, color]) => at(ball(0.42, color, 1, 1.15, 1), side * 3.7 + x, y, 0)));
  return group(...column(-1), ...column(1), ...flags, ...balloons);
};

// ---- the bicycle and who rides it

const wheel = () => group(at(ring(0.36, 0.05, C.dark), 0, 0, 0, 0, Math.PI / 2), at(ring(0.3, 0.018, C.metal), 0, 0, 0, 0, Math.PI / 2), ...[0, 1, 2, 3].map((i) => at(box(0.018, 0.62, 0.018, 0xd8dde6, 0), 0, 0, 0, (i * Math.PI) / 4)), at(stick(0.05, 0.12, C.metal), 0, 0, 0, 0, 0, Math.PI / 2));
/** The bicycle with its load. The rider is a figure of its own (D-016): one function, to be exchanged. */
export function bicycle() {
  const front = bake(wheel(), 0.018), back = bake(wheel(), 0.018); front.position.set(0, 0.4, -0.62); back.position.set(0, 0.4, 0.55);
  const pedal = (side) => { const p = bake(group(at(box(0.15, 0.045, 0.2, C.dark, 0.012), 0, 0, 0))); p.userData = { side }; return p; }, pedals = [pedal(-1), pedal(1)];
  const crank = bake(group(at(ring(0.11, 0.025, C.metal, 16), 0.075, 0, 0, 0, Math.PI / 2), at(box(0.03, 0.19, 0.05, C.metal, 0.012), 0.1, 0.085, 0), at(box(0.03, 0.19, 0.05, C.metal, 0.012), -0.1, -0.085, 0)), 0.014); crank.position.set(0, 0.42, 0);
  const frame = bake(group(bar([0, 0.4, 0.55], [0, 0.42, 0], 0.03, C.red), bar([0, 0.42, 0], [0, 0.92, 0.2], 0.038, C.red), bar([0, 0.4, 0.55], [0, 0.85, 0.18], 0.028, C.red), bar([0, 0.42, 0], [0, 0.86, -0.42], 0.042, C.red), bar([0, 0.85, 0.18], [0, 0.88, -0.42], 0.038, C.red), bar([0, 0.4, -0.62], [0, 1.02, -0.4], 0.036, C.red), bar([-0.32, 1.06, -0.36], [0.32, 1.06, -0.36], 0.028, C.metal), at(stick(0.045, 0.16, C.dark), -0.33, 1.06, -0.36, 0, 0, Math.PI / 2), at(stick(0.045, 0.16, C.dark), 0.33, 1.06, -0.36, 0, 0, Math.PI / 2),
    at(ball(0.13, C.dark, 0.95, 0.42, 1.35), 0, 0.96, 0.22), at(box(0.5, 0.05, 0.62, C.metal), 0, 0.82, 0.62), at(ball(0.085, 0xfff3b0), 0, 0.93, -0.62), at(ball(0.055, C.red), 0, 0.72, 0.98), at(ball(0.05, C.yellow, 1, 0.8, 1), -0.2, 1.12, -0.36)), 0.018);
  const bag = (w, h, d, color, strap) => group(at(box(w, h, d, color), 0, 0, 0), at(box(w * 1.03, h * 1.02, 0.07, strap, 0), 0, 0, d * 0.22), at(box(w * 1.03, h * 1.02, 0.07, strap, 0), 0, 0, -d * 0.22), at(box(w * 0.4, h * 0.3, 0.05, strap, 0.01), 0, 0, d * 0.52));
  const bags = [[0, 0.16, 0, 0.64, 0.3, 0.52, 0xffc43d, C.wood], [-0.33, -0.26, 0.02, 0.21, 0.46, 0.5, 0x37b3a4, C.white], [0.33, -0.26, 0.02, 0.21, 0.46, 0.5, 0xf0604f, C.white], [0.02, 0.46, 0, 0.52, 0.28, 0.44, 0x8b72d6, C.yellow], [-0.03, 0.73, 0.02, 0.38, 0.24, 0.36, 0xff8fc0, C.white]].map(([x, y, z, w, h, d, color, strap], i) => { const b = bake(bag(w, h, d, color, strap)); b.position.set(x, y, z); b.rotation.y = 0.06 * (i - 2); return b; });
  const flag = bake(group(at(box(0.36, 0.22, 0.015, C.red, 0.012), 0.18, 0, 0))); flag.position.set(0.25, 1.62, 0.1);
  const banks = [-0.19, 0, 0.19].map((x) => { const lamp = lit("lamp", new THREE.BoxGeometry(0.11, 0.05, 0.02), 0x7dff8a); lamp.position.set(x, 0.1, 0.36); return lamp; }), cells = bake(group(...[-0.19, 0, 0.19].map((x) => at(box(0.16, 0.2, 0.09, C.dark), x, 0.07, 0.31)))); // three battery banks at the back
  const load = new THREE.Group(); load.position.set(0, 0.85, 0.62); load.add(...bags, cells, ...banks, bake(group(at(stick(0.014, 1.2, C.white), 0.24, 1.15, 0.1)), 0.01), flag);
  const silver = 0xc3cad6, strip = (w, h, d, x, y, z) => at(box(w, h, d, silver, 0.004), x, y, z); // duct tape: across the bag, or over it and the banks. One more for each repair
  const tapes = [0.095, -0.12, -0.1, 0.06, 0.2, 0.17].map((place, i) => { const t = bake(i % 2 ? group(strip(0.72, 0.03, 0.09, 0, 0.33, 0), strip(0.72, 0.03, 0.09, 0, -0.01, 0), strip(0.03, 0.36, 0.09, 0.35, 0.16, 0), strip(0.03, 0.36, 0.09, -0.35, 0.16, 0), at(box(0.12, 0.02, 0.09, silver, 0.004), 0.41, 0.3, 0, 0, 0, 0.7)) : group(strip(0.09, 0.03, 0.72, 0, 0.33, 0.03), strip(0.09, 0.36, 0.03, 0, 0.16, 0.38), strip(0.09, 0.36, 0.03, 0, 0.16, -0.31), at(box(0.09, 0.14, 0.02, silver, 0.004), 0, -0.05, 0.41, 0.5)), 0.008); t.position.set(i % 2 ? 0 : place, 0, i % 2 ? place : 0); t.rotation.set(0, i % 2 ? 0.08 * (i - 2) : 0, i % 2 ? 0.05 * (i - 3) : 0.1 * (i - 1)); return t; });
  const roll = bake(group(at(ring(0.13, 0.055, silver, 14), 0, 0, 0), at(ring(0.075, 0.025, C.wood, 12), 0, 0, 0)), 0.012);
  const bowl = bake(group(at(stick(0.13, 0.1, C.white, 0.34, undefined, 14), 0, 0, 0), at(stick(0.29, 0.02, 0xaebbd0, 0.29, 0, 14), 0, 0.055, 0), at(stick(0.014, 0.24, C.dark), 0, 0.16, 0), at(ball(0.045, C.red), 0, 0.29, 0)), 0.014), found = lit("found", new THREE.BoxGeometry(0.09, 0.09, 0.09), 0x5a1a1a); // the dish on its stick, and a lamp that says whether it has found its satellite
  bowl.rotation.set(0.45, 0, 0); bowl.position.set(-0.52, 1.02, 0.12); found.position.set(-0.52, 0.8, 0.17); load.add(bowl, found, bake(group(at(stick(0.022, 1.05, C.metal), -0.52, 0.46, 0.12), at(stick(0.02, 0.5, C.metal), -0.3, 0, 0.12, 0, 0, Math.PI / 2)), 0.01));
  const body = new THREE.Group(); body.add(front, back, crank, ...pedals, frame, load); return { body, front, back, crank, pedals, load, bags, banks, flag, tapes, roll, bowl, found };
}

/** A neutral figure in a round suit with a helmet: nobody in particular. */
export const LEG = { hip: [0.13, 0.99, 0.2], thigh: 0.4, shin: 0.42 };
export function neutral() {
  const suit = 0x3f74c9, half = (side, long, color, foot) => { const m = bake(group(at(stick(0.085, long, color, 0.1), 0, 0, 0), at(ball(0.095, color), 0, long / 2, 0), ...(foot ? [at(ball(0.1, C.white, 0.9, 0.7, 1.7), 0, -long / 2, -0.05)] : [])), 0.018); m.userData = { side }; return m; };
  const thighs = [-1, 1].map((side) => half(side, LEG.thigh, 0x2f4f8f)), shins = [-1, 1].map((side) => half(side, LEG.shin, 0x2f4f8f, true));
  const head = bake(group(at(ball(0.25, C.skin), 0, 0, 0), ...eyes(0.095, 0.02, -0.21, 0.055), at(ball(0.05, 0xa8323c, 1.3, 0.7, 0.4, 0), 0, -0.1, -0.225), at(ball(0.045, 0xff9d8f, 1, 0.7, 0.4, 0), -0.17, -0.07, -0.18), at(ball(0.045, 0xff9d8f, 1, 0.7, 0.4, 0), 0.17, -0.07, -0.18),
    at(shape(new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), C.yellow), 0, 0.05, 0.02), at(box(0.09, 0.05, 0.5, C.white, 0), 0, 0.335, 0.02), at(ball(0.3, C.yellow, 0.8, 0.12, 0.5), 0, 0.07, -0.2)), 0.02); head.position.set(0, 1.76, 0.05);
  const hand = bake(group(at(stick(0.07, 0.42, suit), 0, 0, -0.2, Math.PI / 2), at(ball(0.08, C.skin), 0, 0, -0.44), at(stick(0.018, 0.4, C.dark), 0, 0.06, -0.62, 1.25), at(box(0.36, 0.22, 0.035, C.dark, 0.012), 0, 0.14, -0.82), at(box(0.31, 0.17, 0.01, 0x9fe0ff, 0), 0, 0.14, -0.798)), 0.018); hand.position.set(0.26, 1.42, 0.02);
  const trunk = bake(group(at(ball(0.34, suit, 0.95, 1.08, 0.9), 0, 1.24, 0.14), at(ball(0.27, C.cream, 0.95, 1.05, 0.9, 0), 0, 1.22, 0.045), at(box(0.34, 0.42, 0.18, C.red), 0, 1.3, 0.46), bar([-0.27, 1.42, 0.02], [-0.36, 1.2, -0.16], 0.07, suit), bar([-0.36, 1.2, -0.16], [-0.32, 1.09, -0.34], 0.06, suit), at(ball(0.08, C.skin), -0.32, 1.09, -0.36)));
  const body = new THREE.Group(); body.add(...thighs, ...shins, trunk, head, hand); return { body, thighs, shins, hand, head };
}

// ---- what stands there in hundreds: geometries, not figures

const tree = (tall) => group(at(stick(0.24, 1.7, 0x8a5636, 0.16, undefined, 7), 0, 0.8, 0), ...(tall ? [[1.45, 1.7, 2.1, C.leaf], [1.15, 1.6, 3.05, 0x64bd55], [0.8, 1.4, 3.95, 0x79cc5f]].map(([r, h, y, color]) => at(cone(r, h, color, 9), 0, y, 0)) : [[0, 2.7, 0, 1.25, C.leaf], [0.75, 2.3, 0.2, 0.8, 0x64bd55], [-0.7, 2.4, -0.25, 0.85, 0x4aa348], [0.1, 3.4, 0.1, 0.85, 0x79cc5f]].map(([x, y, z, r, color]) => at(shape(new THREE.IcosahedronGeometry(r, 1), color), x, y, z))));
const roof = () => shape(new THREE.CylinderGeometry(2.15, 2.15, 4, 3).rotateX(-Math.PI / 2).rotateZ(0).scale(1.12, 0.72, 1), 0xdb5a45);
const WINDOWS = [[-0.85, 1.55, -1.76], [0.85, 1.55, -1.76], [-0.85, 1.55, 1.76], [0.85, 1.55, 1.76]], SIDES = [[1.51, 1.55, 0.8], [1.51, 1.55, -0.8], [-1.51, 1.55, 0.8], [-1.51, 1.55, -0.8]];
export const GROWS = {
  tall: () => melted(tree(true), 0.05), round: () => melted(tree(false), 0.05),
  bush: () => melted(group(at(shape(new THREE.IcosahedronGeometry(0.95, 1), 0x3f9a4a), 0, 0.3, 0), at(shape(new THREE.IcosahedronGeometry(0.62, 0), 0x55b04f), 0.5, 0.62, 0.15), at(shape(new THREE.IcosahedronGeometry(0.57, 0), 0x4aa348), -0.45, 0.6, -0.2)), 0.045),
  house: () => melted(group(at(box(3, 2.5, 3.5, 0xffffff), 0, 1.15, 0), at(roof(), 0, 3.02, 0), at(box(0.8, 1.5, 0.08, 0x7a4a30), 0, 0.72, -1.78), at(box(0.45, 1.2, 0.45, 0xc9826b), 0.85, 3.75, 0.7), ...WINDOWS.map(([x, y, z]) => at(box(0.86, 0.86, 0.06, 0xfff8e6, 0.02), x, y, z)), ...SIDES.map(([x, y, z]) => at(box(0.06, 0.86, 0.86, 0xfff8e6, 0.02), x, y, z))), 0.05),
  panes: () => melted(group(...WINDOWS.map(([x, y, z]) => at(box(0.66, 0.66, 0.1, 0xffffff, 0), x, y, z * 1.008)), ...SIDES.map(([x, y, z]) => at(box(0.1, 0.66, 0.66, 0xffffff, 0), x * 1.008, y, z))), 0),
  post: () => melted(group(at(stick(0.1, 3.3, 0x3a4256, 0.07, undefined, 8), 0, 1.6, 0), at(stick(0.17, 0.3, 0x3a4256, 0.12, undefined, 8), 0, 0.15, 0), at(box(0.09, 0.09, 0.9, 0x3a4256), 0, 3.2, -0.4), at(cone(0.3, 0.24, 0x3a4256, 8), 0, 3.22, -0.8)), 0.03),
  bulb: () => melted(group(at(ball(0.17, 0xffffff, 1, 1, 1, 0), 0, 3.04, -0.8)), 0), pool: () => { const m = melted(group(disc(2.4, 0xffffff, 24)), 0), { position, color } = m.attributes; for (let i = 0; i < color.count; i++) if (Math.hypot(position.getX(i), position.getZ(i)) > 1) color.setXYZ(i, 0, 0, 0); return m.translate(0, 0.075, -1.3); }, // bright in the middle, nothing at its edge
  rock: () => melted(group(at(shape(new THREE.IcosahedronGeometry(0.95, 0), 0xa9a3b8), 0, 0.35, 0, 0.3, 0.5, 0), at(shape(new THREE.IcosahedronGeometry(0.6, 0), 0xc3bdd0), 0.62, 0.25, 0.2, 0, 1, 0.4), at(shape(new THREE.IcosahedronGeometry(0.5, 0), 0x8f88a2), -0.55, 0.75, -0.15, 0.5, 0, 0)), 0.045),
  tuft: () => { const g = group(); for (let i = 0; i < 5; i++) { const a = i * 1.26, h = 0.34 + 0.09 * (i % 3); g.add(at(shape(new THREE.ConeGeometry(0.045, h, 3, 1, true), i % 2 ? 0x8fd45e : 0x6fbf4e, 0), 0.11 * Math.cos(a), h / 2, 0.11 * Math.sin(a), 0.3 * Math.sin(a), 0, -0.3 * Math.cos(a))); } const m = melted(g, 0), n = m.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); return m; }, // lit like the ground it stands on
  flower: () => melted(group(at(stick(0.018, 0.34, 0x4f9a45, 0.018, 0, 4), 0, 0.17, 0), at(shape(new THREE.IcosahedronGeometry(0.095, 0), 0xffffff, 0.014), 0, 0.38, 0), at(shape(new THREE.IcosahedronGeometry(0.05, 0), 0xffd34d, 0), 0, 0.42, -0.05)), 0),
  cloud: () => melted(group(...[[0, 0, 0, 2.2], [2.3, -0.3, 0.2, 1.6], [-2.3, -0.25, -0.2, 1.7], [0.9, 0.9, -0.3, 1.5], [-3.7, -0.7, 0, 1], [3.7, -0.7, 0.1, 0.95]].map(([x, y, z, r]) => at(shape(new THREE.IcosahedronGeometry(r, 2).scale(1, 0.78, 1), 0xffffff), x, y, z))), 0.07),
  stall: () => melted(group(at(box(2, 0.12, 1, C.wood), 0, 0.85, 0), at(box(2.04, 0.5, 0.06, C.cream), 0, 0.62, -0.5), ...[[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]].map(([x, z]) => at(box(0.08, 2.3, 0.08, C.wood, 0.014), x, 1.15, z)), ...[0, 1, 2, 3, 4].map((i) => at(box(0.46, 0.07, 1.5, i % 2 ? 0xffffff : 0xd9d9d9, 0.014), (i - 2) * 0.46, 2.32, -0.1, 0.3)),
    ...Array.from({ length: 9 }, (_, i) => at(shape(new THREE.IcosahedronGeometry(0.15, 0), [0xf0603a, 0xffc43d, 0x7cc950][i % 3], 0.012), -0.8 + 0.2 * i, 1.02, i % 2 ? 0.14 : -0.16))), 0.04),
  string: () => melted(group(...[-1, 1].map((side) => at(stick(0.08, 5.2, C.wood, 0.06, undefined, 7), side * 6.3, 2.6, 0)), ...Array.from({ length: 17 }, (_, i) => { const x = (i - 8) * 0.76; return at(shape(new THREE.ConeGeometry(0.3, 0.55, 3, 1).scale(1, 1, 0.12), [C.red, C.yellow, C.teal, C.pink][i % 4], 0.014), x, 4.25 + 0.011 * x * x, 0, Math.PI); })), 0.03), // little flags across the market
  puff: () => melted(group(shape(new THREE.IcosahedronGeometry(1, 1), 0xffffff)), 0.09), cube: () => melted(group(box(1, 1, 1, 0xffffff, 0)), 0),
  person: () => melted(group(...person([0xffffff, 0x3a2b2b, 0xffffff], false).filter((o) => !o.name), at(stick(0.075, 0.55, 0xffffff, 0.08), -0.42, 1.52, 0, 0, 0, 0.55), at(stick(0.075, 0.55, 0xffffff, 0.08), 0.42, 1.52, 0, 0, 0, -0.55), at(ball(0.09, C.skin), -0.57, 1.8, 0), at(ball(0.09, C.skin), 0.57, 1.8, 0)), 0.03),
};
const mill = () => { const sails = named("sails", {}, ...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return at(box(0.7, 3.4, 0.06, C.white), -1.9 * Math.sin(a), 1.9 * Math.cos(a), 0, 0, 0, a); }), at(ball(0.28, C.red), 0, 0, -0.1)); sails.position.set(0, 5.6, -1.55); return group(at(stick(1.7, 5.4, 0xf6ead2, 1.1), 0, 2.7, 0), at(cone(1.45, 1.5, C.red), 0, 6.1, 0), at(box(0.9, 1.6, 0.1, C.wood), 0, 0.8, -1.62, 0.1), at(ball(0.3, 0x8fe3ff, 1, 1, 0.4), 0, 3.6, -1.26), at(stick(0.12, 0.8, C.wood), 0, 5.6, -1.2, Math.PI / 2), sails); };
const airship = (a, b) => () => group(...Array.from({ length: 10 }, (_, i) => shape(new THREE.SphereGeometry(2.4, 3, 14, (i * Math.PI) / 5, Math.PI / 5).scale(1, 1.15, 1), i % 2 ? a : b, 0.05)), at(cone(1.2, 1.4, b, 12), 0, -2.6, 0, Math.PI), at(box(0.95, 0.75, 0.95, C.wood), 0, -4.3, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => at(stick(0.02, 1.2, C.dark, 0.02, 0, 4), x * 0.42, -3.5, z * 0.42)));

/** What lives beside the dangerous way: large, white, and not at all shy. */
const yeti = () => {
  const fur = 0xf4f7ff, arm = (side) => { const a = named("arm", { side }, at(stick(0.24, 1.5, fur, 0.3), 0, 0.7, 0), at(ball(0.34, fur), 0, 1.5, 0), at(ball(0.2, 0x8d86a8, 1, 0.8, 0.7), 0, 1.68, -0.16)); a.position.set(side * 0.95, 2.55, 0); return a; };
  const tuft = [[-0.7, 2.7, 0.2, 0.5], [0.7, 2.7, 0.2, 0.5], [-0.75, 1.7, 0.1, 0.55], [0.75, 1.7, 0.1, 0.55], [0, 1.2, 0.1, 0.85], [0, 3.75, 0.1, 0.42]].map(([x, y, z, r]) => at(ball(r, fur), x, y, z));
  const head = named("head", {}, at(ball(0.62, fur, 1, 1.05, 0.95), 0, 0, 0), at(ball(0.44, 0x8d86a8, 1, 0.85, 0.6), 0, -0.05, -0.36), ...eyes(0.17, 0.08, -0.6, 0.11), at(ball(0.16, 0xa8323c, 1.6, 0.8, 0.4, 0), 0, -0.24, -0.6), at(box(0.09, 0.11, 0.04, C.white, 0), -0.1, -0.17, -0.67), at(box(0.09, 0.11, 0.04, C.white, 0), 0.1, -0.17, -0.67),
    at(cone(0.12, 0.5, C.horn, 8), -0.45, 0.5, 0, 0, 0, 0.6), at(cone(0.12, 0.5, C.horn, 8), 0.45, 0.5, 0, 0, 0, -0.6)); head.position.set(0, 3.3, -0.25);
  return group(blob(1.4), at(ball(0.98, fur, 1, 1.35, 0.85), 0, 2, 0), ...tuft, head, arm(-1), arm(1), at(stick(0.3, 0.9, fur, 0.34), -0.42, 0.4, 0), at(stick(0.3, 0.9, fur, 0.34), 0.42, 0.4, 0));
};
/** A truck: its face in front, and what it carries painted on its back, since that is what a rider sees of it. Its middle is the middle of its length. */
const truck = (color, paint) => () => {
  const tyre = (x, z) => [at(stick(0.46, 0.34, C.dark), x, 0.46, z, 0, 0, Math.PI / 2), at(stick(0.2, 0.38, C.metal), x, 0.46, z, 0, 0, Math.PI / 2)];
  const turnip = (x, y, z) => [at(ball(0.5, C.white, 1, 1, 0.16, 0.02), x, y, z), at(ball(0.44, 0xb06fc4, 1, 0.5, 0.18, 0), x, y + 0.24, z), ...[-0.4, 0, 0.4].map((turn) => at(ball(0.13, C.leaf, 0.8, 2.3, 0.4, 0.012), x + 0.3 * Math.sin(turn), y + 0.66, z, 0, 0, -turn))];
  return group(blob(1.7), at(box(2.1, 0.3, 7, C.dark), 0, 0.72, 0), at(box(2.3, 2.2, 1.8, color), 0, 1.9, -2.7), at(box(2.06, 0.82, 0.06, 0xbfe9ff, 0.012), 0, 2.38, -3.61), ...eyes(0.45, 2.36, -3.64, 0.27), at(ball(0.34, 0xa8323c, 1.5, 0.35, 0.3, 0.01), 0, 1.46, -3.6), at(box(2.4, 0.36, 0.3, C.metal), 0, 0.72, -3.6), ...[-0.85, 0.85].map((x) => at(ball(0.17, 0xfff3b0, 1, 1, 0.5), x, 1.1, -3.62)), at(stick(0.09, 1.3, C.metal), -1.05, 3.1, -1.95),
    at(box(2.44, 2.6, 5.2, paint), 0, 2.2, 1.1), at(box(2.48, 0.3, 5.22, C.white, 0), 0, 1.5, 1.1), at(box(0.05, 2.3, 0.04, C.dark, 0), 0, 2.2, 3.71), at(box(2.4, 0.2, 0.12, C.metal), 0, 0.8, 3.7), ...[-0.95, 0.95].map((x) => at(box(0.3, 0.2, 0.08, C.red, 0.012), x, 1.02, 3.72)), ...turnip(0, 2.3, 3.74), ...[-1.02, 1.02].flatMap((x) => [-2.7, 0.9, 2.1, 3].flatMap((z) => tyre(x, z))));
};
/** Three people on a stage at the end of the market. */
const band = () => {
  const who = [[-1.15, 1], [0, 0], [1.15, 3]].map(([x, kind]) => { const p = group(...person(CLOTHES[kind], false)); p.position.set(x, 0.36, 0); return p; });
  return group(blob(2), at(box(3.9, 0.36, 2.2, C.wood), 0, 0.18, 0), at(box(3.94, 0.1, 2.24, C.red, 0), 0, 0.3, 0), ...who, at(ball(0.3, C.wood, 1, 1.15, 0.35), -1.15, 1.35, -0.42), at(box(0.9, 0.09, 0.07, C.dark), -0.7, 1.5, -0.45, 0, 0, 0.3), at(stick(0.42, 0.5, C.yellow, 0.42), 0, 1.0, -0.62), at(stick(0.43, 0.06, C.white, 0.43), 0, 1.26, -0.62), ...[0, 1, 2, 3].map((i) => at(box(0.13, 0.5, 0.28, i % 2 ? C.white : C.teal, 0.014), 0.94 + 0.14 * i, 1.35, -0.46)),
    ...[-1.9, 1.9].map((x) => at(stick(0.06, 3.4, C.white), x, 1.7, 0.9)), ...Array.from({ length: 9 }, (_, i) => at(ball(0.11, [C.red, C.yellow, C.teal][i % 3], 1, 1, 1, 0.012), (i - 4) * 0.47, 3.32 - 0.03 * (16 - (i - 4) ** 2), 0.9)));
};
/** Where a road parts: left a warning with what waits there, right an arrow. */
const SAYS = [
  () => [at(box(0.34, 0.26, 0.04, C.dark, 0), -1.0, 3.03, 0.21), at(box(0.17, 0.2, 0.04, C.dark, 0), -0.7, 3.0, 0.21), at(ball(0.065, C.dark, 1, 1, 0.4, 0), -1.08, 2.87, 0.21), at(ball(0.065, C.dark, 1, 1, 0.4, 0), -0.72, 2.87, 0.21)],
  () => [at(box(0.1, 0.27, 0.04, C.dark, 0), -0.95, 3.06, 0.21), at(ball(0.06, C.dark, 1, 1, 0.4, 0), -0.95, 2.84, 0.21)],
  () => [at(box(0.62, 0.15, 0.04, C.red, 0), -0.95, 3.15, 0.21), ...[-1.2, -0.7].map((x) => at(box(0.05, 0.34, 0.04, C.dark, 0), x, 2.93, 0.21)), at(box(0.5, 0.09, 0.04, C.dark, 0), -0.95, 2.92, 0.21)],
];
const sign = (n) => () => {
  const board = (w, h, color, x, y, turn) => group(at(box(w, h, 0.12, color, 0.03), x, y, 0.12, 0, 0, turn), at(lit("face", new THREE.BoxGeometry(w - 0.1, h - 0.1, 0.02), color), x, y, 0.185, 0, 0, turn)), point = (color, x, y, turn) => at(shape(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), color, 0.03), x, y, 0.12, 0, 0, turn);
  return group(at(stick(0.1, 3.4, C.wood), 0, 1.7, 0), board(1.5, 0.62, C.yellow, -0.95, 3, 0.08), point(C.yellow, -1.85, 2.93, Math.PI + 0.08), ...SAYS[n](),
    board(1.5, 0.62, 0x5cc46a, 0.95, 2.2, -0.05), point(0x5cc46a, 1.85, 2.15, -0.05), at(box(0.36, 0.08, 0.04, C.dark, 0), 0.95, 2.1, 0.21), at(box(0.14, 0.08, 0.04, C.dark, 0), 0.74, 2.14, 0.21, 0, 0, -0.7), at(box(0.14, 0.08, 0.04, C.dark, 0), 1.16, 2.14, 0.21, 0, 0, 0.7), at(ball(0.05, C.dark, 1, 1, 0.4, 0), 0.83, 2.32, 0.21), at(ball(0.05, C.dark, 1, 1, 0.4, 0), 1.07, 2.32, 0.21)); // a smile
};

/** A checkpoint: the cloth is down until somebody has been here. */
const flag = () => { const cloth = named("cloth", {}, at(box(0.95, 0.6, 0.05, 0x5cc46a, 0.03), 0.52, 0, 0), at(box(0.4, 0.09, 0.02, C.white, 0), 0.62, 0.03, 0.04, 0, 0, 0.8), at(box(0.2, 0.09, 0.02, C.white, 0), 0.4, -0.04, 0.04, 0, 0, -0.8), at(box(0.4, 0.09, 0.02, C.white, 0), 0.62, 0.03, -0.04, 0, 0, 0.8), at(box(0.2, 0.09, 0.02, C.white, 0), 0.4, -0.04, -0.04, 0, 0, -0.8)); return group(at(stick(0.06, 3.3, C.wood), 0, 1.65, 0), at(ball(0.11, C.yellow), 0, 3.34, 0), cloth); };

const BUILD = { yeti, sign0: sign(0), sign1: sign(1), sign2: sign(2), truck0: truck(0xe8483f, 0xf6ead2), truck1: truck(0x2f8fbf, 0xffe7a3), truck2: truck(0xf2a03d, 0xd8ecff), band, flag, goat, sheep, scooter, soup, puddle, hole, crossing, beyond, engine, wagon0: wagon(0xf2a03d), wagon1: wagon(0x4a90d9), wagon2: wagon(0xd8588f), ufo, rocket, hut, arch, mill, airship0: airship(0xff6f61, 0xfff1c9), airship1: airship(0x49b6ff, 0xffe066), fan0: () => fan(0), fan1: () => fan(1), fan2: () => fan(2), fan3: () => fan(3) };
const made = new Map();
/** A figure by its name. Melted once, then only copied; parts with a material of their own get their own. */
export function figure(kind) {
  if (!made.has(kind)) made.set(kind, bake(BUILD[kind]()));
  const copy = made.get(kind).clone(); copy.traverse((o) => { if (o.userData.own) o.material = o.material.clone(); }); return copy;
}
/** The whole train; world.js puts every part on the ground by itself, since the world is round. */
export const train = () => group(figure("engine"), ...Array.from({ length: TRAIN.cars - 1 }, (_, i) => figure(`wagon${i % 3}`)));
