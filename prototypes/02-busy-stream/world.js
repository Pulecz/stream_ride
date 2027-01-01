// The planet, what stands on it, and how everything moves (DESIGN 7.3, 7.4, 7.8). figures.js makes the figures, look.js the comic look.
import * as THREE from "./vendor/three/three.module.js";
import { bicycle, figure, GROWS, LEG, neutral, train } from "./figures.js";
import { bake, breeze, makeBits, makeSky, outlines, toon, windy } from "./look.js";
import { ACTS, alongTo, axes, bend, bendTo, FLAGS, forkAt, FORKS, grade, ground, HEDGE, laneTo, LENGTH, LEVELS, middle, mix, pathOf, place, PAD, PLANET, random, RIDE, ROAD, roadOf, second, signal, STEP, SEAT, seatHigh, sunHeight, sunPoint, thingPoint, TRAIN, TRUCK, TUNNEL } from "./rules.js";

const V = (a) => new THREE.Vector3(...a), clamp = (v, low, high) => Math.min(high, Math.max(low, v)), UP = new THREE.Vector3(0, 1, 0);
const LAMPS = { near: 24, off: HEDGE - 0.75 }, PARTS = 20, SEEN = 80; // the planet in twenty slices; only those in reach are drawn, the rest is behind the edge of the world
const RIDER = 1; // the layer only the player sees; the phone does not film its owner

/** Stands a thing on the ground. turn: where it looks, 0 along the road, to the right positive. */
export function stand(object, s, x, height = 0, turn = 0, slope = 0) {
  const { ahead, right, up } = axes(s, x);
  const forward = V(mix([Math.cos(turn), ahead], [Math.sin(turn), right], [slope, up])).normalize();
  const side = new THREE.Vector3().crossVectors(forward, V(up)).normalize(), top = new THREE.Vector3().crossVectors(side, forward);
  object.matrix.makeBasis(side, top, forward.negate()); object.quaternion.setFromRotationMatrix(object.matrix);
  object.position.copy(V(place(s, x, height)));
}

// ---- the ground, the road, the tunnel

const offRoad = (s, x) => Math.min(Math.abs(x - bend(s)), Math.abs(x - second(s))); // from the nearer of the two roads
const between = (s) => bend(s) - second(s); // how far they are apart
const AMONG = { trucks: "bush", wild: "rock", market: "bush" }, inMarket = (s) => forkAt(s)?.name === "market" && between(s) > 7; // what stands between the two roads, and where the stalls are
const bumps = (s, x) => { const off = offRoad(s, x), wild = clamp((off - HEDGE - 1) / 12, 0, 1); return wild * 1.6 * (Math.sin(s * 0.13 + x * 0.21) + Math.sin(s * 0.07 - x * 0.16 + 2)); };
const field = (s, x) => ground(s) * (1 - clamp((Math.abs(x) - 22) / 40, 0, 1)) + bumps(s, x); // the hills end beside the road
const soil = (s, x) => field(s, x) - ground(s); // for place(), which counts from the height of the road
const inTunnel = (s, x, room) => s > TUNNEL.from - 3 && s < TUNNEL.to + 3 && Math.abs(x - bend(s)) < room;
const surface = (points, index, material) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); g.setIndex(index); g.computeVertexNormals(); const mesh = new THREE.Mesh(g, material); mesh.receiveShadow = true; return mesh; };
const cloth = (color, more = {}) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...more });

/** A strip along a road. Where the other road lies over it, its white lines stop. */
function ribbon(from, to, height, color, dashes = 0, { road = bend, begins = 0, ends = LENGTH, stops = () => false } = {}) {
  const points = [], index = [], count = Math.round(1.38 * (ends - begins)), wide = to - from > 1 ? 8 : 1; // the ground is round to the sides too, and a flat strip would sink into the road below it
  for (let i = 0; i <= count; i++) {
    const s = begins + (i / count) * (ends - begins);
    for (let j = 0; j <= wide; j++) points.push(...place(s, road(s) + from + ((to - from) * j) / wide, height));
    if (i < count && !stops(s) && (!dashes || i % dashes < dashes / 2)) for (let j = 0; j < wide; j++) { const a = i * (wide + 1) + j, b = a + wide + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  return surface(points, index, cloth(color));
}

/** A vault over the road, with lamps, and the hill it goes through. It is why there is no signal here. */
function tunnel() {
  const along = 26, round = 14, wide = HEDGE + 0.9, high = 5.6, parts = [];
  const vault = (more) => { const points = []; for (let i = 0; i <= along; i++) { const s = TUNNEL.from + (i / along) * (TUNNEL.to - TUNNEL.from); for (let j = 0; j <= round; j++) { const a = (j / round) * Math.PI; points.push(...place(s, bend(s) - Math.cos(a) * (wide + more), Math.sin(a) * (high + more) - 0.2)); } } return points; };
  const index = []; for (let i = 0; i < along; i++) for (let j = 0; j < round; j++) { const a = i * (round + 1) + j, b = a + round + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  parts.push(surface(vault(0), index, cloth(0x7a7288, { flatShading: true })), surface(vault(2.2), index, cloth(0x57a548, { flatShading: true })));
  const row = 3 * (round + 1), edge = (from, to, color) => { for (const end of [0, along]) { // the stone face around each mouth
    const points = [...vault(from).slice(end * row, (end + 1) * row), ...vault(to).slice(end * row, (end + 1) * row)], faces = []; for (let j = 0; j < round; j++) faces.push(j, j + 1, round + 1 + j, j + 1, round + 2 + j, round + 1 + j);
    const mesh = surface(points, faces, cloth(color, { flatShading: true })); mesh.position.addScaledVector(V(axes(end ? TUNNEL.to : TUNNEL.from, 0).ahead), end ? 0.03 : -0.03); parts.push(mesh); } };
  edge(0.01, 2.21, 0xc9bba6); edge(-0.12, 0.14, 0x231a2c); edge(2.1, 2.36, 0x231a2c);
  for (let s = TUNNEL.from + 3; s < TUNNEL.to; s += 5.5) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.4), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); stand(lamp, s, bend(s), high - 0.45); parts.push(lamp); }
  return parts;
}

function land(chance) {
  const along = 380, across = 92, points = [], colors = [], index = [], c = new THREE.Color(), meadow = [0x79c74f, 0x6bbd49, 0x8bd35b, 0x5fae47].map((color) => new THREE.Color(color)), fields = [0xf0d24a, 0x9adb5e, 0xc98fd8, 0x5fae47, 0xe9b95a, 0x79c74f].map((color) => new THREE.Color(color));
  for (let i = 0; i <= along; i++) for (let j = 0; j <= across; j++) {
    const s = ((i % along) / along) * LENGTH, t = (j / across) * 2 - 1, x = Math.sign(t) * Math.abs(t) ** 1.3 * PLANET * Math.PI * 0.499, off = offRoad(s, x);
    points.push(...mix([PLANET + field(s, x), axes(s, x).up]));
    const plot = Math.floor(s / 24) * 7 + Math.floor((x + 260) / 19) * 13; c.copy(off > 17 && plot % 5 < 3 ? fields[plot % 6] : meadow[(i * 7 + j * 13) % 4]); if (off > 17 && plot % 5 < 3) c.lerp(meadow[0], j % 2 ? 0.25 : 0); colors.push(c.r, c.g, c.b);
    if (i < along && j < across) { const a = i * (across + 1) + j, b = a + across + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const mesh = surface(points, index, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3)); return mesh;
}

/** Whether something stands in the way of who looks from the road at the rocket: close to it, or in the wedge from there to where the rider is by then. */
function inView(p, pad) {
  const back = pad.s - p.s, aside = (p.x - bend(p.s)) * pad.side; if (aside < 0 || back < -9 || back > 40) return false;
  return back < 9 ? aside < PAD + 9 : aside > (PAD * (28 - back)) / 28 - 6 && aside < (PAD * (44 - back)) / 44 + 7;
}

/** Everything that stands there in hundreds, slice by slice, so that what is behind the edge of the world costs nothing. */
function growth(chance, light) {
  const slices = Array.from({ length: PARTS }, () => new THREE.Group()), all = [], dummy = new THREE.Object3D(), tint = new THREE.Color();
  const glass = new THREE.MeshBasicMaterial({ vertexColors: true }), bulbs = new THREE.MeshBasicMaterial({ vertexColors: true }), pools = new THREE.MeshBasicMaterial({ color: 0xffd36b, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), grass = windy(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toon.gradientMap, side: THREE.DoubleSide }));
  const sow = (kind, places, material = toon, casts = false, detail = false) => {
    const geometry = GROWS[kind](), bySlice = slices.map(() => []);
    for (const p of places) { p.s = (p.s + LENGTH) % LENGTH; bySlice[Math.floor((p.s / LENGTH) * PARTS) % PARTS].push(p); }
    bySlice.forEach((list, k) => {
      if (!list.length) return; const mesh = new THREE.InstancedMesh(geometry, material, list.length); mesh.castShadow = casts; mesh.receiveShadow = material === toon || material === grass; mesh.userData = { detail };
      list.forEach((p, i) => { stand(dummy, p.s, p.x, p.up ?? 0, p.turn ?? 0); dummy.scale.setScalar(p.size ?? 1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); if (p.color !== undefined) mesh.setColorAt(i, tint.setHex(p.color)); all.push({ mesh, i, s: p.s, x: p.x, high: ["tall", "round", "house", "panes"].includes(kind), matrix: dummy.matrix.clone() }); });
      slices[k].add(mesh);
    });
  };
  const free = (s, x, room) => !inTunnel(s, x, room) && !(between(s) > 0.5 && room !== 1 && x < bend(s) && offRoad(s, x) < (room === HEDGE + 3 ? ROAD + 0.2 : HEDGE + 4)), side = () => (chance() < 0.5 ? -1 : 1), far = (from, wide) => from + wide * chance() ** 1.5;
  const rocks = [], bushes = [], tall = [], round = [], houses = [], posts = [], tufts = [], flowers = [], stalls = [], strings = [];
  const stone = (s, x) => rocks.push({ s: s + 0.6 * chance(), x, up: soil(s, x) - 0.1, size: 0.8 + 0.5 * chance(), turn: 6 * chance() }), bush = (s, x) => bushes.push({ s: s + chance(), x, up: soil(s, x), size: 0.72 + 0.4 * chance(), turn: 6 * chance() });
  for (const { name, parted } of FORKS) for (let s = parted.from; s < parted.to; s += 1.5) (AMONG[name] === "rock" ? stone : bush)(s, bend(s) - between(s) / 2); // what stands between the two roads
  for (let s = 0; s < LENGTH; s += 1.75) for (const way of [-1, 1]) if (free(s, bend(s), 1) && !(way < 0 && inMarket(s))) { const x = bend(s) + way * (HEDGE + 0.9 + 0.35 * chance()) - (way < 0 ? between(s) : 0); if (way < 0 && between(s) > 3 && AMONG[forkAt(s).name] === "rock") stone(s, x); else bush(s, x); }
  const { parted: market } = FORKS[2], COLORS = [0xff8f7a, 0xffd36b, 0x8fd8a8, 0x9fc8ff, 0xf3a6d0]; // the market: stalls at its left edge, houses behind them, little flags above
  for (let s = market.from + 2, i = 0; s < market.to - 2; s += 3.1, i++) { const x = second(s) - HEDGE - 0.9; stalls.push({ s, x, up: soil(s, x), turn: 1.57, color: COLORS[i % 5] }); if (i % 3 === 1) strings.push({ s: s + 1.5, x: second(s + 1.5) }); if (i % 2 === 0) houses.push({ s: s + 1, x: second(s + 1) - HEDGE - 5, up: soil(s, second(s) - HEDGE - 5) - 0.1, turn: 1.57, size: 1.15 + 0.3 * chance(), color: [0xffd0b5, 0xcfe8ff, 0xfff0c9, 0xf6c6dd][(i / 2) % 4] }); }
  for (let i = 0; i < 38; i++) { const s = (i + 0.2 + 0.6 * chance()) * (LENGTH / 38), x = bend(s) + side() * (HEDGE + 6 + 9 * chance()); if (free(s, x, 15)) houses.push({ s, x, up: soil(s, x) - 0.1, turn: x > bend(s) ? -1.57 + 0.5 * (chance() - 0.5) : 1.57 + 0.5 * (chance() - 0.5), size: 1 + 0.25 * chance(), color: [0xfff0c9, 0xffd0b5, 0xcfe8ff, 0xf6c6dd, 0xd9f0c4][i % 5] }); }
  for (let i = 0; i < 560; i++) { const s = chance() * LENGTH, x = bend(s) + side() * far(HEDGE + 3, 36), size = 0.75 + 0.75 * chance(); if (!free(s, x, 13) || houses.some((h) => Math.abs(h.s - s) < 5 && Math.abs(h.x - x) < 5)) continue; (chance() < 0.45 ? tall : round).push({ s, x, up: soil(s, x) - 0.1, size, turn: 6 * chance(), color: [0xffffff, 0xf2ffd9, 0xdfffe6, 0xfff2c4][i % 4] }); }
  for (let s = 8, i = 0; s < LENGTH - 6; s += LAMPS.near, i++) if (free(s, bend(s), 1) && !(i % 2 === 0 && between(s) > 0.5)) { const way = i % 2 ? 1 : -1; posts.push({ s, x: bend(s) + way * LAMPS.off, turn: way > 0 ? -1.57 : 1.57 }); }
  for (let i = 0; i < (light ? 3300 : 8200); i++) { const s = chance() * LENGTH, near = i % 8 < 5, x = bend(s) + side() * (near ? ROAD + 0.15 + (HEDGE - ROAD - 0.4) * chance() : far(HEDGE + 1.6, 20)); if (free(s, x, HEDGE + 3)) tufts.push({ s, x, up: soil(s, x), size: 0.7 + 0.75 * chance(), turn: 6 * chance() }); }
  for (let i = 0; i < 900; i++) { const c = Math.floor(chance() * 5), s = (Math.floor(i / 9) + chance() * 0.35) * (LENGTH / 100), x = bend(s) + (Math.floor(i / 9) % 2 ? 1 : -1) * (i % 3 ? ROAD + 0.5 + 2.6 * chance() : HEDGE + 2.4 + 6 * chance()); if (free(s, x, HEDGE + 3)) flowers.push({ s, x, up: soil(s, x), size: 0.8 + 0.7 * chance(), turn: 6 * chance(), color: [0xff6b8a, 0xffffff, 0xffc93d, 0xa884f3, 0xff8a4c][c] }); }
  sow("stall", stalls, toon, true); sow("string", strings, toon); sow("rock", rocks, toon, !light); sow("bush", bushes, toon, !light); sow("tall", tall, toon, true); sow("round", round, toon, true); sow("house", houses, toon, true); sow("panes", houses.map(({ color, ...h }) => h), glass); sow("post", posts, toon, true); sow("bulb", posts, bulbs); sow("pool", posts, pools); sow("tuft", tufts, grass, false, true); sow("flower", flowers, toon, false, true);
  let hidden = []; const nothing = new THREE.Matrix4().makeScale(0, 0, 0), put = (p, matrix) => { p.mesh.setMatrixAt(p.i, matrix); p.mesh.instanceMatrix.needsUpdate = true; };
  return {
    slices, houses, glass, bulbs, pools,
    /** Nothing stands on the rails, and nothing high between the road and a rocket. rails: where they are this time; pads: where rockets start. */
    clear(rails, pads) { for (const p of hidden) put(p, p.matrix); hidden = all.filter((p) => rails.some((s) => Math.abs(p.s - s) < 3.4) || (p.high && pads.some((pad) => inView(p, pad)))); for (const p of hidden) put(p, nothing); },
    show(s, detail) { slices.forEach((slice, k) => { const d = Math.abs(((((k + 0.5) / PARTS) * LENGTH - s + 1.5 * LENGTH) % LENGTH) - LENGTH / 2); slice.visible = d < SEEN; if (slice.visible) for (const mesh of slice.children) mesh.visible = !mesh.userData.detail || detail; }); },
  };
}

// ---- the whole world

const mood = (h, high, low, shine, disc, sun, air, floor, power, fill, stars) => ({ h, high, low, shine, disc, sun, air, floor, power, fill, stars });
const MOODS = [ // the day, from the height of the sun
  mood(0.95, 0x2f9df0, 0xbdeaff, 0xfff2b0, 0xfffbe0, 0xfff4dc, 0xd6efff, 0x7fae5c, 2.5, 1.6, 0), mood(0.45, 0x4aa6ee, 0xffe6b0, 0xffe08a, 0xfff3b0, 0xffe7bd, 0xdcecff, 0xb9c47c, 2.6, 1.95, 0),
  mood(0.2, 0x6d7fd6, 0xffb36b, 0xffb057, 0xffe27a, 0xffc685, 0xe3d4f0, 0xc4b27c, 2.7, 2.1, 0.1), mood(0.02, 0x4a4aa8, 0xff7d5e, 0xff8a4a, 0xffb84d, 0xff9f6b, 0xc9b6f0, 0xa892a8, 2.3, 2.1, 0.55), mood(-0.2, 0x1f2260, 0x9a5a9e, 0xc25a7a, 0xff7a4d, 0xb49cff, 0xa9a8f5, 0x7a84b4, 1.4, 2, 1),
];
const HUES = ["high", "low", "shine", "disc", "sun", "air", "floor"], PARTY = [0xffd34d, 0xff6b8a, 0x7fe3ff, 0xb9f56a, 0xc79bff, 0xffffff];

/** light: for a phone, which gets less grass, a smaller crowd and no shadows from the hedge. */
export function makeWorld({ light: easy = false } = {}) {
  const scene = new THREE.Scene(), chance = random(20261228), dice = random(7), tint = new THREE.Color(), dummy = new THREE.Object3D(), light = new THREE.DirectionalLight(0xffffff, 2), air = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.3), sky = makeSky(), grown = growth(chance, easy);
  scene.add(sky.mesh, light, light.target, air, land(chance), ...grown.slices, ...tunnel(), ribbon(-ROAD - 0.09, ROAD + 0.09, 0.04, 0x4a3a42), ribbon(-ROAD, ROAD, 0.052, 0xe3cfa4), ribbon(-ROAD + 0.14, -ROAD + 0.3, 0.06, 0xfff6dc, 0, { stops: (s) => between(s) > 0.3 && between(s) < 2 * ROAD - 0.2 }), ribbon(ROAD - 0.3, ROAD - 0.14, 0.06, 0xfff6dc), ribbon(-0.07, 0.07, 0.065, 0xfff6dc, 4));
  const LOOKS = { trucks: [0x8d8a97, 0xfff6dc], wild: [0xc7ab8b, 0xefe2c6], market: [0xd9b8a0, 0xd9b8a0] }; // the dangerous ways: asphalt, earth, and paving without a line
  FORKS.forEach(({ name, from, to, parted }, n) => {
    const [ground2, line] = LOOKS[name], other = { road: second, begins: from, ends: to }, apart = { ...other, stops: (s) => between(s) < 2 * ROAD - 0.2 };
    scene.add(ribbon(-ROAD - 0.09, ROAD + 0.09, 0.034, 0x4a3a42, 0, other), ribbon(-ROAD, ROAD, 0.046, ground2, 0, other), ribbon(-ROAD + 0.14, -ROAD + 0.3, 0.059, line, 0, other), ribbon(ROAD - 0.3, ROAD - 0.14, 0.059, line, 0, apart));
    if (name === "trucks") { const path = { road: pathOf, begins: parted.from + 6, ends: parted.to + 2 }, half = ROAD - TRUCK.path; scene.add(ribbon(-half, half, 0.056, 0xd9705a, 0, path), ribbon(-half - 0.14, -half, 0.06, 0xfff6dc, 0, path)); } else scene.add(ribbon(-0.07, 0.07, 0.064, line, 9, apart)); // the path for bicycles is red
    const post = figure(`sign${n}`), signAt = parted.from + 2; post.scale.setScalar(0.85); stand(post, signAt, bend(signAt) - between(signAt) / 2); scene.add(post);
  });
  light.castShadow = true; Object.assign(light.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 150 }); light.shadow.normalBias = 0.06; light.shadow.bias = -0.0006; light.shadow.mapSize.set(2048, 2048);
  const palette = MOODS.map((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, HUES.includes(k) ? new THREE.Color(v) : v]))), now0 = Object.fromEntries(HUES.map((k) => [k, new THREE.Color()]));

  // far away: clouds, mills, balloons
  const white = toon.clone(); white.color.set(0xffffff); const clouds = new THREE.InstancedMesh(GROWS.cloud(), white, 38); clouds.frustumCulled = false;
  for (let i = 0; i < 38; i++) { stand(dummy, (i + chance()) * (LENGTH / 38), side3(chance) * (8 + 90 * chance()), 24 + 16 * chance(), chance() * 6); dummy.scale.setScalar(0.7 + 0.8 * chance()); dummy.updateMatrix(); clouds.setMatrixAt(i, dummy.matrix); } scene.add(clouds);
  const mills = [64, 236, 400, 566, 660].map((s, i) => { const mill = figure("mill"), x = bend(s) + (i % 2 ? 1 : -1) * 21; stand(mill, s, x, soil(s, x) - 0.2, i % 2 ? -2.2 : 2.2); mill.scale.setScalar(1.25); scene.add(mill); return { mill, s, side: i % 2 ? 1 : -1, away: false }; });
  const ships = [140, 360, 560, 770].map((s, i) => { const ship = figure(`airship${i % 2}`); ship.traverse((o) => { o.castShadow = false; }); scene.add(ship); return { ship, s, x: (i % 2 ? 1 : -1) * 26, i }; });

  // the rider
  const bike = bicycle(), rider = neutral(), both = new THREE.Group(); both.add(bike.body, rider.body); both.traverse((o) => o.layers.set(RIDER)); scene.add(both);
  light.layers.enable(RIDER); air.layers.enable(RIDER);
  const passenger = figure("goat"); passenger.scale.setScalar(0.74); passenger.visible = false; both.add(passenger); bike.load.add(...bike.tapes, bike.roll); let shownBehind = false, wound = 0; // the phone sees these, so they keep layer 0

  // what flies and what stays on the road
  const puffs = makeBits(GROWS.puff(), toon, 170), cubes = makeBits(GROWS.cube(), new THREE.MeshBasicMaterial({ vertexColors: true }), 420), drops = makeBits(GROWS.cube().scale(0.05, 1.6, 0.05), new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.75 }), 260); scene.add(puffs.mesh, cubes.mesh, drops.mesh);
  const MARKS = 200, markPoints = new Float32Array(MARKS * 12), marks = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x1d1a24, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); marks.geometry.setAttribute("position", new THREE.BufferAttribute(markPoints, 3)); marks.geometry.setIndex(Array.from({ length: MARKS }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => 4 * i + k)).flat()); marks.frustumCulled = false; scene.add(marks);
  const crowd = new THREE.InstancedMesh(GROWS.person(), toon, easy ? 14 : 26), guests = Array.from({ length: easy ? 14 : 26 }, (_, i) => ({ s: -16 + (i >> 1) * (easy ? 2.7 : 1.5) + 0.5 * chance(), x: (i % 2 ? -1 : 1) * (ROAD + 1.15 + 1.1 * ((i >> 1) % 2) + 0.4 * chance()), hop: chance() * 6, size: 0.9 + 0.2 * chance() })); guests.forEach((g, i) => crowd.setColorAt(i, tint.setHex([0xff8fb0, 0x8fd0ff, 0xffe07a, 0xb7f08a, 0xd0b0ff, 0xffb27a][i % 6]))); crowd.frustumCulled = false; crowd.castShadow = crowd.receiveShadow = true; crowd.visible = false; scene.add(crowd);

  let props = [], loose = [], turned = 0, crankAt = 0, fallen = null, wetSky = 0, dim = 0, mark = 0, lastMark = null, shadows = true, detail = true, due = {}, shake = 0, volley = 0;
  const often = (key, seconds, every) => { due[key] = (due[key] ?? 0) + seconds; if (due[key] < every) return false; due[key] = 0; return true; };
  const spot = (s, x, height, more = [0, 0, 0]) => { const { ahead, right, up } = axes(s, x); return V(mix([1, place(s, x, height)], [more[0], ahead], [more[1], right], [more[2], up])); };
  const way = (s, x, a, r, u) => { const { ahead, right, up } = axes(s, x); return V(mix([a, ahead], [r, right], [u, up])); };
  const any = (wide) => (dice() * 2 - 1) * wide;
  const smoke = (s, x, height, color, size, more = {}) => puffs.add({ at: spot(s, x, height), speed: way(s, x, any(0.6), any(0.6), 0.7 + 0.8 * dice()), color, size, grow: 0.5, life: 0.9 + 0.6 * dice(), thin: 1, ...more });
  const burst = (at, n, fast, colors, more = {}) => { for (let i = 0; i < n; i++) { const speed = new THREE.Vector3(any(1), any(1), any(1)).normalize().multiplyScalar(fast * (0.75 + 0.25 * dice())); cubes.add({ at: at.clone(), speed, color: colors[i % colors.length], size: 0.13, life: 1 + 0.5 * dice(), pull: 4, thin: 1.1, spin: 9, ...more }); } };
  const firework = (s, x) => { const color = PARTY[Math.floor(dice() * PARTY.length)]; burst(spot(s, x, 11 + 6 * dice()), 46, 9, [color, color, 0xffffff], { size: 0.24, life: 1.5, pull: 3 }); };

  const add = (thing) => {
    const kind = { fan: `fan${Math.abs(Math.round(thing.s)) % 4}`, rails: "beyond", party: "arch", truck: `truck${thing.load % 3}` }[thing.kind] ?? thing.kind, object = thing.kind === "train" ? train() : figure(kind); scene.add(object);
    const p = { thing, object, x: thing.x, parts: {}, blobs: [] }; object.traverse((o) => { if (o.name === "blob") p.blobs.push(o); else if (o.name) (p.parts[o.name] ??= []).push(o); });
    if (thing.kind === "rails") { p.track = track(thing.s); scene.add(p.track); }
    props.push(p);
  };
  const remove = (p) => { scene.remove(p.object); if (p.track) { scene.remove(p.track); p.track.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); } };

  const room = (ride) => { const pads = ride.acts.filter((act) => act.pad).map((act) => act.pad); grown.clear(ride.things.filter((o) => o.kind === "rails").map((o) => o.s), pads); for (const m of mills) m.away = pads.some((pad) => pad.side === m.side && Math.abs(m.s - pad.s + 12) < 32); };
  const posts = FLAGS.flatMap((s, i) => [-1, 1].map((side) => { const object = figure("flag"), x = bend(s) + side * (ROAD + 0.8); stand(object, s, x, soil(s, x)); scene.add(object); let cloth; object.traverse((o) => { if (o.name === "cloth") cloth = o; }); return { object, cloth, s, n: i + 1, up: 0 }; }));
  const reset = (ride) => {
    for (const post of posts) { post.up = ride.flag >= post.n ? 1 : 0; post.there = LEVELS[ride.level].flags; }
    for (const p of props) remove(p); for (const q of loose) scene.remove(q.object); props = []; ride.things.forEach(add); room(ride);
    loose = []; fallen = null; crankAt = 0; wetSky = dim = shake = volley = 0; lastMark = null; markPoints.fill(0); marks.geometry.attributes.position.needsUpdate = true; puffs.clear(); cubes.clear(); drops.clear(); passenger.visible = false; bike.bags.forEach((bag, i) => { bag.visible = i < Math.max(1, bike.bags.length - ride.lost); }); // a new stream from a flag has lost some already
  };

  function scatter(ride) { // the bags leave
    const left = bike.bags.filter((b) => b.visible), chances = random(ride.steps);
    left.forEach((bag, i) => {
      const object = bag.clone(); object.traverse((o) => o.layers.set(0)); object.position.copy(spot(ride.s, ride.x, 1.1)); scene.add(object);
      loose.push({ object, speed: way(ride.s, ride.x, ride.v * (0.4 + 0.7 * chances()), (chances() * 2 - 1) * 4, 3.5 + 4 * chances()), spin: new THREE.Vector3(chances() * 9 - 4, chances() * 9 - 4, chances() * 9 - 4) });
      if (i >= left.length - 1 && left.length > 1) bag.visible = false; // one bag a fall is gone for good
    });
    for (let i = 0; i < 12; i++) smoke(ride.s + 2.6 + dice(), ride.x + any(1.8), 0.2, 0xf3e4c4, 0.12 + 0.12 * dice(), { grow: 0.3 }); // on the far side, so that the fall is seen
  }

  /** Things that only happen once. */
  function hear(ride, event) {
    const { s, x } = ride;
    if (event.type === "thanks") burst(spot(s, x, 2.2), 34, 5, PARTY, { life: 1.1 });
    else if (event.type === "act over" && event.done && !["rain", "rider", "gift"].includes(event.what)) burst(spot(s + 1.5, x, 2.6), 22, 4, PARTY);
    else if (event.type === "splash") for (let i = 0; i < 26; i++) cubes.add({ at: spot(s + 0.4, x + any(0.7), 0.1), speed: way(s, x, ride.v * 0.5 + any(1.5), any(3), 2.5 + 3 * dice()), color: i % 3 ? 0x6fc6f7 : 0xffffff, size: 0.12, life: 0.9, pull: 9 });
    else if (event.type === "bump") for (let i = 0; i < 6; i++) smoke(s, x + any(0.5), 0.1, 0xd9bd8f, 0.2);
    else if (event.type === "cloud") for (let i = 0; i < 40; i++) smoke(s - 0.6 - 0.05 * i, x + any(0.8), 0.7 + dice(), i % 3 ? 0x9bd84e : 0xc6ec6a, 0.35 + 0.3 * dice(), { life: 2.6 + dice(), grow: 0.35 });
    else if (event.type === "rescue") { burst(spot(s, x, 2), 44, 6, [0x7dff8a, 0xffffff, 0xffd34d], { life: 1.2 }); for (let i = 0; i < 14; i++) smoke(s + 0.5, x + any(1), 1 + dice(), 0xb9ffc0, 0.14); }
    else if (event.type === "wind") for (let i = 0; i < 5; i++) cubes.add({ at: spot(s - 0.7, x + event.side * 0.4, 1.1 + any(0.2)), speed: way(s, x, any(1), event.side * 2 + any(1), 1.5 + dice()), color: i % 2 ? 0xdfe4ec : 0xaab4c4, size: 0.06, life: 0.6, pull: 7, spin: 14 });
    else if (event.type === "comes off") for (let i = 0; i < 14; i++) cubes.add({ at: spot(s - 0.8, x + any(0.3), 1), speed: way(s, x, any(1.5), any(3), 2 + 2 * dice()), color: [0xdfe4ec, 0xaab4c4, 0xffc43d, 0x2c2c3a][i % 4], size: 0.1, life: 1.3, pull: 9, spin: 12 });
    else if (event.type === "got") burst(spot(s + 3, x, 5), 40, 7, PARTY, { life: 1.3 });
    else if (event.type === "over" && event.why === "arrived") volley = 9;
    else if (event.type === "rider left") {
      const object = figure("goat"); object.scale.setScalar(0.74); object.position.copy(spot(s, x, 1.8)); object.children.forEach((o) => { if (o.name === "blob") o.visible = false; }); scene.add(object);
      loose.push({ object, speed: way(s, x, ride.v * 0.5, 4.5 * (event.why === "thrown" ? 1 : -1), 6), spin: new THREE.Vector3(3, 5, 2) });
    }
  }

  // ---- how each kind moves

  const swing = (p, walks, now, fast) => { for (const leg of p.parts.leg ?? []) leg.rotation.x = walks ? 0.65 * Math.sin(now * fast + leg.userData.phase) : 0; };
  const wave = (p, happy, now) => { for (const arm of p.parts.arm ?? []) { const { side } = arm.userData; arm.rotation.set(happy || side > 0 ? -0.35 : 2.7, 0, side * (happy ? -0.5 + 0.3 * Math.sin(now * 16) : -0.15 + 0.2 * Math.sin(now * 5))); } };
  const POSE = {
    goat({ thing, object, parts }, ride, now, moved) {
      const walks = Math.abs(moved) > 1e-5; stand(object, thing.s, thing.x, walks ? 0.1 * Math.abs(Math.sin(now * 14)) : 0, walks ? (moved > 0 ? 1.57 : -1.57) : thing.x > roadOf(thing) ? -1.2 : 1.2);
      swing({ parts }, walks, now, 14); parts.head[0].rotation.set(0.25 * Math.sin(now * 2 + thing.s), 0.3 * Math.sin(now * 0.9 + thing.s), 0);
    },
    sheep({ thing, object, parts }, ride, now, moved) {
      const walks = Math.abs(moved) > 1e-5, hop = thing.runs ? 0.4 : 0.07; stand(object, thing.s, thing.x, walks ? hop * Math.abs(Math.sin(now * 9 + thing.x)) : 0, walks ? (moved > 0 ? 1.57 : -1.57) : -1.57 * (thing.goes ? -thing.goes : 1));
      swing({ parts }, walks, now, thing.runs ? 20 : 11); parts.head[0].rotation.x = walks ? 0.12 * Math.sin(now * 11) : 0.5 + 0.2 * Math.sin(now * 2 + thing.x);
    },
    fan(p, ride, now) { const { thing } = p; stand(p.object, thing.s, thing.x, thing.happy ? 0.4 * Math.abs(Math.sin(now * 8)) : 0, Math.atan2(ride.x - thing.x, thing.s < ride.s ? 1 : -1)); wave(p, thing.happy, now); },
    soup({ thing, object, parts }, ride, now) {
      stand(object, thing.s, thing.x, 0, thing.x > roadOf(thing) ? -1.2 : 1.2); parts.full[0].visible = !thing.eaten; parts.full[0].position.y = -0.16 * Math.min(1, (thing.bites ?? 0) / ACTS.eatFor);
      for (const puff of parts.steam) { const q = (now * 0.45 + puff.userData.i / 3) % 1; puff.visible = !thing.eaten; puff.position.set(0.1 * Math.sin(now * 2 + puff.userData.i * 2), 1.1 + 0.8 * q, 0); puff.scale.setScalar(0.5 + q); puff.material.opacity = 0.65 * (1 - q); }
    },
    scooter(p, ride, now) {
      const { thing } = p; stand(p.object, thing.s, thing.x, 0.02 * Math.sin(now * 40), Math.atan(bendTo(thing.s)) + (thing.happy ? 0.12 : 0)); wave(p, thing.happy, now); for (const wheel of p.parts.wheel) wheel.rotation.x = -(thing.s / 0.27) % (2 * Math.PI);
      if (often("exhaust", 1 / 60, 0.12)) smoke(thing.s - 0.9, thing.x, 0.3, 0xd8d8e0, 0.09, { life: 0.6 });
    },
    crossing({ thing, object, parts }, ride, now) { stand(object, thing.s, bend(thing.s), 0, 0); gate(parts, thing, now); },
    rails({ thing, object, parts }, ride, now) { const gateThing = ride.things.find((o) => o.kind === "crossing"); stand(object, thing.s + TRAIN.track, bend(thing.s + TRAIN.track), 0, 0); gate(parts, gateThing ?? { down: 0 }, now); },
    train({ thing, object }, ride, now) {
      object.position.set(0, 0, 0); object.quaternion.identity(); object.children.forEach((part, i) => { const x = thing.x - thing.goes * (3.3 + i * TRAIN.long); stand(part, thing.s, x, 0.12 + 0.03 * Math.sin(now * 30 + i), thing.goes * 1.57); });
      if (often("steam", 1 / 60, 0.05)) smoke(thing.s, thing.x - thing.goes, 4.2, 0xffffff, 0.45, { grow: 1.3, life: 1.5 }); shake = Math.max(shake, 0.5 * clamp(1 - Math.abs(thing.x - ride.x) / 40, 0, 1));
    },
    ufo({ thing, object, parts }, ride, now) {
      stand(object, thing.s, thing.x, thing.high, now * 0.8); object.rotateZ(0.12 * Math.sin(now * 2.2)); const t = thing.at ?? 0, on = t > 2 && t < 8.2, lifts = clamp((t - 3) / 4.6, 0, 1); parts.beam[0].visible = on; parts.beam[0].scale.set(1, Math.max(0.1, thing.high), 1); parts.beam[0].material.opacity = 0.3 + 0.12 * Math.sin(now * 12);
      parts.caught[0].visible = t > 1.2; parts.caught[0].position.y = -thing.high + (thing.high - 1.4) * lifts; parts.caught[0].rotation.set(2 * lifts * Math.sin(now), now * 3 * Math.min(1, 4 * lifts), 0); if (t > 7.8) parts.caught[0].visible = false;
      for (const lamp of parts.light) lamp.material.color.setHex((Math.floor(now * 8) + lamp.userData.i) % 3 ? 0x6a5a2a : 0xffe36b);
    },
    rocket({ thing, object, parts }, ride, now) {
      const t = thing.at ?? 0, on = t > ACTS.ignites; stand(object, thing.s, thing.x, thing.high - 9 * Math.max(0, 1 - t / 0.8) ** 2 + soil(thing.s, thing.x) + (on && t < 2.4 ? 0.05 * Math.sin(now * 70) : 0), 0.8); parts.flame[0].visible = on; parts.flame[0].scale.set(1, 0.85 + 0.3 * Math.sin(now * 45), 1);
      if (on && often("blast", 1 / 60, 0.03)) smoke(thing.s + any(1), thing.x + any(1), Math.max(0.4, thing.high - 0.5) + soil(thing.s, thing.x), dice() < 0.3 ? 0xffd9a0 : 0xf4f0ea, 0.7, { grow: 1.6, life: 1.8, speed: way(thing.s, thing.x, any(4), any(4), thing.high < 2 ? 0.4 : -2) }); if (on) shake = Math.max(shake, 0.25 * clamp(1 - thing.high / 40, 0, 1));
    },
    hut({ thing, object }, ride, now) { stand(object, thing.s, thing.x, 0, thing.x > bend(thing.s) ? -1.35 : 1.35); if (thing.busy) { object.rotateZ(0.06 * Math.sin(now * 26)); if (often("hut", 1 / 60, 0.25)) smoke(thing.s, thing.x, 2.8, 0xb7e26a, 0.16); } },
    yeti({ thing, object, parts }, ride, now) { stand(object, thing.s, thing.x, thing.high + soil(thing.s, thing.x) + 0.12 * Math.abs(Math.sin(now * 5)), Math.PI + Math.atan2(thing.x - ride.x, thing.s - ride.s) + 0.15 * Math.sin(now * 2.5)); wave({ parts }, true, now); parts.head[0].rotation.z = 0.15 * Math.sin(now * 3); },
    truck({ thing, object }, ride, now) {
      stand(object, thing.s, thing.x, 0.02 * Math.sin(now * 37 + thing.load), Math.atan(laneTo(thing.s))); shake = Math.max(shake, 0.3 * clamp(1 - Math.hypot(thing.s - ride.s, thing.x - ride.x) / 12, 0, 1));
      if (often(`truck${thing.load}`, 1 / 60, 0.14)) smoke(thing.s - 1.9, thing.x - 1, 3.8, 0x8d8a97, 0.18, { life: 0.9 });
    },
    band(p, ride, now) { stand(p.object, p.thing.s, p.thing.x, 0.05 * Math.abs(Math.sin(now * 5.2)), 1.35); wave(p, true, now * 0.5); },
    party({ thing, object }) { stand(object, thing.s, bend(thing.s), 0, 0); },
  };
  function gate(parts, thing, now) { for (const pole of parts.pole) pole.rotation.z = pole.userData.side * -1.42 * (1 - (thing.down ?? 0)); for (const lamp of parts.lamp) lamp.material.color.setHex(thing.blinks && (Math.floor(now * 3.5) + lamp.userData.i) % 2 ? 0xff3b30 : 0x5a1a1a); }

  /** between: how far the picture is ahead of the last whole step. */
  function draw(ride, seconds, between, now) {
    const s = ride.s + (ride.crash || ride.over ? 0 : ride.v * STEP * between), x = ride.x, { ahead, right, up } = axes(s, x), turn = Math.atan(RIDE.follows * alongTo(ride, s)) + RIDE.leanTurns * ride.lean, h = sunHeight(s); // where it really goes, not where the road does
    shake = Math.max(0, shake - 1.6 * seconds); breeze.now.value = now;
    if (ride.crash && !fallen) { fallen = ride.crash; scatter(ride); shake = 0.7; }
    if (!ride.crash) fallen = null;
    const t = ride.crash ? ride.crash.at / ride.crash.seconds : 0, fly = 4 * t * (1 - t);
    stand(both, s, x, 0, turn, grade(s));
    turned += (ride.v * seconds) / 0.4; bike.front.rotation.x = bike.back.rotation.x = -turned;
    crankAt += (ride.pushes * Math.PI - crankAt) * Math.min(1, seconds * 14); bike.crank.rotation.x = -crankAt;
    const rocks = 0.1 * Math.sin(crankAt) * Math.min(1, ride.v / 3), dips = ride.braking && ride.v > 0.5 ? 0.1 : 0;
    bike.body.rotation.set(-dips * 0.35, 0, -ride.lean); bike.body.position.set(0, 0, 0); rider.body.rotation.set(-dips, 0, -ride.lean * 0.8 + rocks); rider.body.position.set(0, 0, 0);
    bike.banks.forEach((lamp, i) => { const full = ride.battery - i; lamp.material.color.setHex(full > 0.3 ? 0x7dff8a : full > 0 ? (Math.floor(now * 4) % 2 ? 0xffa03a : 0x5a3a1a) : 0x3a1a1a); });
    if (shownBehind !== (ride.tape !== null)) { shownBehind = ride.tape !== null; wound = 0; bike.body.traverse((o) => { if (!bike.tapes.includes(o) && o !== bike.roll && !bike.tapes.includes(o.parent) && o.parent !== bike.roll) { if (shownBehind) o.layers.enable(0); else o.layers.disable(0); } }); } // who mends it films it
    bike.tapes.forEach((tape, i) => { const repair = ride.repairs[i + bike.tapes.length * Math.floor((ride.repairs.length - 1 - i) / bike.tapes.length)] ?? ride.repairs[i]; tape.visible = Boolean(repair && !repair.off && repair.turns) || (ride.tape?.turns > 0 && i === ride.repairs.length % bike.tapes.length); tape.scale.y = bike.bags[3].visible ? 1.8 : 1; }); // round everything that is still there
    bike.roll.visible = ride.tape !== null; if (ride.tape) { wound += (ride.tape.turns * Math.PI - wound) * Math.min(1, seconds * 12); const a = wound - 0.6; bike.roll.position.set(0.6 * Math.cos(a), 0.3 + 0.52 * Math.sin(a), 0.05); bike.roll.rotation.set(0, 0.3, a); }
    bike.bowl.rotation.y = ride.dish >= 1 ? 0 : (1 - ride.dish) * 0.9 * Math.sin(now * 6); bike.found.material.color.setHex(ride.way !== 2 ? 0x2c3a2e : ride.dish > 0.2 ? 0x7dff8a : Math.floor(now * 6) % 2 ? 0xff3b30 : 0x5a1a1a); // it searches, and it has it
    bike.load.rotation.z = (ride.tape ? 0.05 * Math.sin(wound) : 0) - ride.sway * 1.3; bike.flag.rotation.y = 1.57 + 0.5 * Math.sin(now * (4 + ride.v)); // the wind of the ride
    if (ride.crash) {
      const side = ride.crash.side;
      bike.body.rotation.set(0, side * 5 * t, -side * (0.6 + 0.97 * Math.min(1, 4 * t))); bike.body.position.set(0, 0.8 * fly * (t < 0.6 ? 1 : 0.4), 0);
      rider.body.position.set(side * 1.3 * Math.sin(Math.PI * t), 2.1 * fly, -2.6 * Math.sin(Math.PI * t)); rider.body.rotation.set(-6.283 * Math.min(1, t * 1.25), 0, side * 1.2 * fly);
    }
    const stands = ride.v < 0.6 && !ride.crash; [-1, 1].forEach((side, i) => legs(side, i, stands, ride.crash, now));
    rider.hand.rotation.set(ride.pitch, -ride.yaw, 0, "YXZ"); rider.head.rotation.set(0.5 * ride.pitch, -clamp(ride.yaw, -1.5, 1.5) * 0.85, 0, "YXZ");
    const shout = ride.mouth > 0 ? 1 + 0.09 * Math.sin(now * 60) : 1; rider.body.scale.set(shout, 2 - shout, shout); rider.head.scale.setScalar(ride.mouth > 0 ? 1.25 : 1);
    rider.body.visible = !(ride.away > 0); // behind a closed door
    passenger.visible = ride.rider !== null; passenger.position.set(SEAT.beside, seatHigh(ride), SEAT.back); passenger.rotation.set(0, 1.9, -1.2 * ride.lean); // on top of whatever has not fallen off yet
    for (const part of passenger.children) if (part.name === "head") part.rotation.set(0.2 * Math.sin(now * 3), 0.5 + 0.7 * Math.sin(now * 1.3), 0); else if (part.name === "leg") part.rotation.x = part.position.z < 0 ? 1.2 : -1.2; else if (part.name === "blob") part.visible = false;

    while (props.length < ride.things.length) add(ride.things[props.length]); // came along on the way
    for (const p of props) {
      const { thing, object } = p, d = thing.s - ride.s; object.visible = d > -44 && d < 78 && !thing.on && !thing.gone; if (p.track) p.track.visible = d > -60 && d < 90; if (!object.visible) continue;
      const moved = thing.x - p.x; p.x = thing.x; for (const blob of p.blobs) blob.visible = !shadows; (POSE[thing.kind] ?? flat)(p, ride, now, moved);
    }
    for (const bag of loose) {
      if (bag.still) continue; const low = bag.object.position.length(), floor = PLANET + ground(ride.s) + 0.2, down = bag.object.position.clone().normalize();
      bag.speed.addScaledVector(down, -13 * seconds); bag.object.position.addScaledVector(bag.speed, seconds);
      bag.object.rotation.x += bag.spin.x * seconds; bag.object.rotation.y += bag.spin.y * seconds; bag.object.rotation.z += bag.spin.z * seconds;
      if (low < floor && bag.speed.dot(down) < 0) { bag.speed.addScaledVector(down, -1.45 * bag.speed.dot(down)).multiplyScalar(0.6); bag.spin.multiplyScalar(0.5); if (bag.speed.length() < 0.7) bag.still = true; }
    }
    if (seconds) happens(ride, s, x, seconds);
    weather(ride, s, x, h, seconds, now); far(ride, s, seconds, now);
  }
  const flat = ({ thing, object }) => stand(object, thing.s, thing.x);

  /** From the hip to the pedal, with a knee that points forward. A rider who stands has the feet on the ground. */
  function legs(side, i, stands, crash, now) {
    const a = crankAt + (side > 0 ? 0 : Math.PI), foot = crash ? [side * 0.4, 0.5, 0.1 + 0.35 * Math.sin(now * 20 + side)] : stands ? [side * 0.36, 0.1, 0.02] : [side * 0.17, 0.5 + 0.17 * Math.cos(a), -0.17 * Math.sin(a)], hip = V([side * LEG.hip[0], LEG.hip[1], LEG.hip[2]]), to = V(foot), line = to.clone().sub(hip), far = Math.min(line.length(), LEG.thigh + LEG.shin - 0.01); line.normalize();
    const along = (far * far + LEG.thigh ** 2 - LEG.shin ** 2) / (2 * far), out = Math.sqrt(Math.max(0, LEG.thigh ** 2 - along * along)), front = new THREE.Vector3(side * 0.12, 0, -1); front.addScaledVector(line, -front.dot(line)).normalize();
    const knee = hip.clone().addScaledVector(line, along).addScaledVector(front, out), end = hip.clone().addScaledVector(line, far);
    for (const [bone, from, until] of [[rider.thighs[i], hip, knee], [rider.shins[i], knee, end]]) { bone.position.copy(from).add(until).multiplyScalar(0.5); bone.quaternion.setFromUnitVectors(UP, from.clone().sub(until).normalize()); }
    const pedal = bike.pedals[i]; pedal.position.set(side * 0.17, 0.42 + 0.17 * Math.cos(a), -0.17 * Math.sin(a));
  }

  /** Dust, a black line behind the brake, rain, wind, smoke, fireworks. */
  function happens(ride, s, x, seconds) {
    const beside = Math.abs(x - middle(ride, s)) > ROAD, live = !ride.crash && !ride.over;
    if (live && ride.v > 1.5 && ride.braking && !beside && often("dust", seconds, 0.045)) smoke(s - 0.6, x + any(0.15), 0.08, 0xf3e2bd, 0.09, { life: 0.45, grow: 0.25 });
    if (live && ride.v > 1.5 && beside && often("dust", seconds, 0.03)) cubes.add({ at: spot(s - 0.6, x + any(0.15), 0.1), speed: way(s, x, any(1), any(1.4), 1.6 + 1.6 * dice()), color: [0x7ecb4f, 0x5aa83c, 0x8a5a35][Math.floor(3 * dice())], size: 0.09, life: 0.6, pull: 8, spin: 10 }); // blades and earth
    if (live && ride.braking && ride.v > 0.8) {
      const here = [spot(s - 0.5, x - 0.05, 0.085), spot(s - 0.5, x + 0.05, 0.085)];
      if (lastMark && lastMark[0].distanceTo(here[0]) > 0.12) { [...lastMark, ...here].forEach((p, i) => p.toArray(markPoints, mark * 12 + 3 * i)); mark = (mark + 1) % MARKS; marks.geometry.attributes.position.needsUpdate = true; lastMark = here; } else lastMark ??= here;
    } else lastMark = null;
    const pours = ride.act?.what === "rain" && ride.act.at < 0.6 * ACTS.rain; wetSky += ((pours ? 1 : 0) - wetSky) * Math.min(1, 2.5 * seconds);
    if (pours) for (let i = 0; i < Math.round((easy ? 210 : 420) * seconds); i++) { const at = s + 6 + any(13); if (at < TUNNEL.from - 1 || at > TUNNEL.to + 1) drops.add({ at: spot(at, x + any(9), 9), speed: way(at, x, -1.5, 0, -17), size: 0.4, life: 0.52, along: true }); } // never under a roof
    const blows = ride.act?.what === "wind" ? ride.act : null; breeze.strong.value += ((blows ? 0.75 : 0.16) - breeze.strong.value) * Math.min(1, 2 * seconds); if (blows) breeze.side.value = blows.side;
    if (blows && often("leaves", seconds, 0.03)) cubes.add({ at: spot(s + any(12) + 4, x - blows.side * 9, 0.4 + 3 * dice()), speed: way(s, x, any(1), blows.side * (9 + 5 * dice()), any(1)), color: [0x7ecb4f, 0xffffff, 0xd9a441, 0xbfe9ff][Math.floor(4 * dice())], size: 0.14, life: 1.9, spin: 12 });
    for (const house of grown.houses) { const d = house.s - s; if (d > -30 && d < 55 && often(`chimney${house.s}`, seconds, 0.7)) smoke(house.s + 0.4, house.x, 4.6 * house.size + house.up, 0xffffff, 0.22, { life: 2.4, thin: 0.3, grow: 0.3 }); }
    const near = LENGTH - s; if ((near < 60 && often("finish", seconds, 0.55)) || (volley > 0 && often("volley", seconds, 0.22))) firework(s + 18 + any(10), x + any(16)); volley -= seconds;
    puffs.step(seconds); cubes.step(seconds); drops.step(seconds);
  }

  /** The light, the sky and the lamps follow the sun; the sun follows the road. */
  function weather(ride, s, x, h, seconds, now) {
    let i = 1; while (i < palette.length - 1 && h < palette[i].h) i++; const a = palette[i - 1], b = palette[i], k = clamp((a.h - h) / (a.h - b.h), 0, 1), between = (key) => a[key] + (b[key] - a[key]) * k; for (const key of HUES) now0[key].copy(a[key]).lerp(b[key], k);
    dim += ((s > TUNNEL.from && s < TUNNEL.to ? 1 : 0) - dim) * Math.min(1, 5 * seconds);
    const u = sky.uniforms, here = V(place(s, x, 0)), up = V(axes(s, x).up), sunAt = V(sunPoint(ride)).sub(V(place(s, x, 1.5))).normalize(); tint.setHex(0x93a0b0);
    u.up.value.copy(up); u.sun.value.copy(sunAt); u.high.value.copy(now0.high).lerp(tint, 0.65 * wetSky); u.low.value.copy(now0.low).lerp(tint, 0.65 * wetSky); u.shine.value.copy(now0.shine).multiplyScalar(1 - 0.8 * wetSky); u.disc.value.copy(now0.disc); u.stars.value = between("stars") * (1 - wetSky); u.now.value = now;
    const from = sunAt.clone().addScaledVector(up, Math.max(0, 0.6 - sunAt.dot(up))).normalize(); light.target.position.copy(here); light.position.copy(here).addScaledVector(from, 75);
    light.color.copy(now0.sun); light.intensity = between("power") * (1 - 0.45 * wetSky) * (1 - 0.8 * dim); air.color.copy(now0.air); air.groundColor.copy(now0.floor); air.intensity = between("fill") * (1 - 0.35 * dim);
    const evening = clamp((0.42 - h) / 0.3, 0, 1); grown.glass.color.setHex(0x8fc4e6).lerp(tint.setHex(0xffd35c), evening); grown.bulbs.color.setHex(0xcfd6e0).lerp(tint.setHex(0xfff0a8), evening); grown.pools.opacity = 0.7 * evening; white.color.copy(now0.low).lerp(tint.setHex(0xffffff), 0.62 + 0.3 * clamp(h, 0, 1));
  }
  function far(ride, s, seconds, now) {
    for (const post of posts) { post.object.visible = post.there && Math.abs(post.s - s) < SEEN; if (!post.object.visible) continue; post.up += ((ride.flag >= post.n ? 1 : 0) - post.up) * (1 - Math.exp(-seconds * 6)); post.cloth.position.y = 0.75 + 2.2 * post.up; post.cloth.rotation.y = 0.35 * Math.sin(now * 3.1 + post.s); }
    grown.show(s, detail); for (const { mill, s: where, away } of mills) { mill.visible = !away && Math.abs(where - s) < SEEN; mill.traverse((o) => { if (o.name === "sails") o.rotation.z = now * 0.7; }); }
    for (const { ship, s: where, x, i } of ships) { ship.visible = Math.abs(where - s) < SEEN + 20; stand(ship, where, x + 3 * Math.sin(now * 0.1 + i), 19 + 1.2 * Math.sin(now * 0.5 + i), now * 0.05); }
    crowd.visible = s > LENGTH - 80; if (crowd.visible) { guests.forEach((g, i) => { const at0 = LENGTH + g.s; stand(dummy, at0, bend(at0) + g.x, 0.45 * Math.abs(Math.sin(now * 6 + g.hop)), g.x > 0 ? -1.2 : 1.2); dummy.scale.setScalar(g.size); dummy.updateMatrix(); crowd.setMatrixAt(i, dummy.matrix); }); crowd.instanceMatrix.needsUpdate = true; }
  }
  const setShadows = (on, size = 2048) => { shadows = on; light.castShadow = on; if (light.shadow.mapSize.x !== size) { light.shadow.mapSize.set(size, size); light.shadow.map?.dispose(); light.shadow.map = null; } };
  const ray = new THREE.Raycaster();
  /** Whether a house or a tree stands in front of the sun, for whoever looks from here. */
  const sunHidden = (ride, eye) => { const sun = V(sunPoint(ride)); ray.set(eye, sun.sub(eye).normalize()); return ray.intersectObjects(grown.slices.filter((slice) => slice.visible).flatMap((slice) => slice.children.filter((mesh) => mesh.castShadow)), false).length > 0; };
  /** What of this kind stands there now: the check asks whether a picture shows it. */
  const shown = (kind) => (kind === "rider" ? [passenger] : kind === "tape" ? [bike.roll, ...bike.tapes] : [...props.filter((p) => p.thing.kind === kind).map((p) => p.object), ...(kind === "party" ? [crowd] : [])]).filter((o) => o.visible);
  return { scene, draw, reset, room, hear, shown, sunHidden, RIDER, setShadows, setOutlines: outlines, setDetail(on) { detail = on; }, get shake() { return shake; } };
}

const side3 = (chance) => (chance() < 0.5 ? -1 : 1);
/** Rails and sleepers across the road and out into the fields. */
function track(s) {
  const parts = new THREE.Group(), rail = (from, to, height, color) => { const points = [], index = []; for (let i = 0; i <= 60; i++) { const x = -66 + (i * 132) / 60; for (const off of [from, to]) points.push(...place(s + off, x, height)); if (i < 60) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); } return surface(points, index, cloth(color)); };
  parts.add(rail(-1.7, 1.7, 0.07, 0xa99a86), rail(-0.82, -0.7, 0.13, 0x3a3444), rail(0.7, 0.82, 0.13, 0x3a3444));
  const beams = new THREE.InstancedMesh(GROWS.cube().scale(0.32, 0.08, 2.5), toon, 110), dummy = new THREE.Object3D(), tint = new THREE.Color(0x8a5a3b); for (let i = 0; i < 110; i++) { stand(dummy, s, -66 + i * 1.2, 0.09); dummy.updateMatrix(); beams.setMatrixAt(i, dummy.matrix); beams.setColorAt(i, tint); } beams.receiveShadow = true; beams.frustumCulled = false; parts.add(beams); return parts;
}
