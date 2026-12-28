
// The planet and everything on it, from boxes, balls and cones (DESIGN 7.3, 7.4). Placeholders for things that people make.
import * as THREE from "./vendor/three/three.module.js";
import { axes, bend, bendTo, grade, ground, HEDGE, LENGTH, mix, place, PLANET, random, ROAD, STEP, sunHeight, sunPoint } from "./rules.js";

const V = (a) => new THREE.Vector3(...a);
const paint = (color, more = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
const C = {
  grass: 0x7cb862, grassFar: 0x5fa05a, road: 0xd9c8a3, line: 0xf4ead0, bush: 0x3f8a4c, trunk: 0x8a5a3b, leaf: [0x4d9a57, 0x6fae4e, 0x3d8562],
  wall: [0xf2d6b3, 0xe9b7a0, 0xc9dbe6], roof: 0xb5523f, white: 0xf7f4ec, dark: 0x2b2d33, horn: 0xc9b48a, soup: 0xe2602c, table: 0x9b6a43,
  water: 0x4aa3d8, hole: 0x2a221d, mud: 0x7b5f45, frame: 0xe0453a, suit: 0x3c5a80, belly: 0xf3efe4, skin: 0xe9b993,
  bags: [0xf2b134, 0x4f9d8f, 0xd9594c, 0x7a6bb0, 0xe88fae],
};
const box = (w, h, d, color) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paint(color));
const ball = (r, color, more) => new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), paint(color, more));
const stick = (r, h, color, r2 = r) => new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 10), paint(color));
const at = (mesh, x, y, z, rx = 0, ry = 0, rz = 0) => { mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); return mesh; };
const group = (...parts) => { const g = new THREE.Group(); g.add(...parts); return g; };
const shadow = (r) => at(new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: 0x14301c, transparent: true, opacity: 0.28, depthWrite: false })), 0, 0.03, 0, -Math.PI / 2);

/** Stands a thing on the ground. turn: where it looks, 0 along the road, to the right positive. */
export function stand(object, s, x, height = 0, turn = 0, slope = 0) {
  const { ahead, right, up } = axes(s, x);
  const forward = V(mix([Math.cos(turn), ahead], [Math.sin(turn), right], [slope, up])).normalize();
  const side = new THREE.Vector3().crossVectors(forward, V(up)).normalize(), top = new THREE.Vector3().crossVectors(side, forward);
  object.matrix.makeBasis(side, top, forward.negate()); object.quaternion.setFromRotationMatrix(object.matrix);
  object.position.copy(V(place(s, x, height)));
}

function ribbon(from, to, height, color, dashes = 0) {
  const points = [], index = [], count = 720;
  for (let i = 0; i <= count; i++) {
    const s = (i / count) * LENGTH;
    for (const off of [from, to]) points.push(...place(s, bend(s) + off, height));
    if (i < count && (!dashes || i % dashes < dashes / 2)) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); g.setIndex(index); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
}

function planet(chance) {
  const along = 260, across = 72, points = [], colors = [], index = [], near = new THREE.Color(C.grass), far = new THREE.Color(C.grassFar), c = new THREE.Color();
  for (let i = 0; i <= along; i++) for (let j = 0; j <= across; j++) {
    const s = ((i % along) / along) * LENGTH, x = ((j / across) * 2 - 1) * PLANET * Math.PI * 0.499, off = Math.abs(x - bend(s));
    const wild = Math.min(1, Math.max(0, (off - HEDGE - 1) / 12)), hill = ground(s) * (1 - Math.min(1, Math.max(0, (Math.abs(x) - 22) / 40)));
    const bumps = wild * 1.6 * (Math.sin(s * 0.13 + x * 0.21) + Math.sin(s * 0.07 - x * 0.16 + 2));
    points.push(...mix([PLANET + hill + bumps, axes(s, x).up]));
    c.copy(near).lerp(far, 0.55 * wild + 0.25 * ((i * 7 + j * 13) % 5) / 5); colors.push(c.r, c.g, c.b);
    if (i < along && j < across) { const a = i * (across + 1) + j, b = a + across + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(index); g.computeVertexNormals();
  const parts = [new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }))];
  const many = (geometry, color, places) => {
    const mesh = new THREE.InstancedMesh(geometry, paint(0xffffff), places.length), dummy = new THREE.Object3D(), tint = new THREE.Color();
    places.forEach(([s, x, height, size, shade], i) => { stand(dummy, s, x, height, chance() * 6); dummy.scale.setScalar(size); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); mesh.setColorAt(i, tint.setHex(shade ?? color)); });
    mesh.frustumCulled = false; parts.push(mesh); // one box round a whole planet culls nothing
  };
  const bushes = [], trunks = [], crowns = [], walls = [], roofs = [];
  for (let s = 0; s < LENGTH; s += 1.5) for (const side of [-1, 1]) bushes.push([s + chance(), bend(s) + side * (HEDGE + 0.75 + 0.4 * chance()), 0.25, 0.75 + 0.45 * chance()]);
  for (let i = 0; i < 420; i++) {
    const s = chance() * LENGTH, x = bend(s) + (chance() < 0.5 ? -1 : 1) * (HEDGE + 3 + 34 * chance() ** 1.5), size = 0.8 + 0.9 * chance();
    if (chance() < 0.12) { walls.push([s, x, 1.2, 1, C.wall[i % 3]]); roofs.push([s, x, 3.1, 1]); continue; }
    trunks.push([s, x, 0.6 * size, size]); crowns.push([s, x, 2.4 * size, size, C.leaf[i % 3]]);
  }
  many(new THREE.IcosahedronGeometry(1, 1), C.bush, bushes); many(new THREE.CylinderGeometry(0.16, 0.22, 1.6, 6), C.trunk, trunks);
  many(new THREE.ConeGeometry(1.15, 3, 7), 0, crowns); many(new THREE.BoxGeometry(3, 2.6, 3.4), 0, walls); many(new THREE.ConeGeometry(2.9, 1.7, 4), C.roof, roofs);
  parts.push(ribbon(-ROAD, ROAD, 0.05, C.road), ribbon(-ROAD, -ROAD + 0.12, 0.06, C.line), ribbon(ROAD - 0.12, ROAD, 0.06, C.line), ribbon(-0.06, 0.06, 0.065, C.line, 4));
  return parts;
}

// ---- things beside and on the road

const MAKE = {
  goat() {
    const head = group(at(box(0.3, 0.32, 0.42, C.white), 0, 0, -0.12), at(stick(0.05, 0.34, C.horn, 0.01), -0.09, 0.28, 0, 0.5), at(stick(0.05, 0.34, C.horn, 0.01), 0.09, 0.28, 0, 0.5),
      at(ball(0.045, C.dark), -0.16, 0.05, -0.2), at(ball(0.045, C.dark), 0.16, 0.05, -0.2), at(stick(0.05, 0.24, 0xdcd2bd, 0.01), 0, -0.24, -0.25, Math.PI));
    head.position.set(0, 1.02, -0.55); head.name = "head";
    const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const leg = at(box(0.11, 0.5, 0.11, 0xdcd2bd), a * 0.16, 0.25, b * 0.32); leg.name = "leg"; return leg; });
    return group(shadow(0.62), at(box(0.5, 0.48, 0.95, C.white), 0, 0.7, 0), at(box(0.1, 0.18, 0.12, C.white), 0, 0.95, 0.5), head, ...legs);
  },
  fan() {
    const arm = (side) => { const a = group(at(stick(0.07, 0.62, 0xe88fae), 0, 0.3, 0)); a.position.set(side * 0.3, 1.15, 0); a.name = "arm"; a.userData.side = side; return a; };
    const right = arm(1); right.add(at(box(0.2, 0.34, 0.04, C.dark), 0, 0.72, -0.04), at(box(0.17, 0.3, 0.01, 0x9fd8ff), 0, 0.72, -0.066));
    return group(shadow(0.5), at(stick(0.1, 0.6, C.dark), -0.13, 0.3, 0), at(stick(0.1, 0.6, C.dark), 0.13, 0.3, 0), at(stick(0.3, 0.75, 0xe88fae, 0.22), 0, 0.95, 0),
      at(ball(0.26, C.skin), 0, 1.58, 0), at(ball(0.035, C.dark), -0.09, 1.62, -0.24), at(ball(0.035, C.dark), 0.09, 1.62, -0.24), at(box(0.12, 0.05, 0.03, 0xa8443c), 0, 1.5, -0.25),
      at(ball(0.28, 0x6b3f2a), 0, 1.68, 0.06), arm(-1), right);
  },
  soup() {
    const steam = [0, 1, 2].map((i) => { const puff = ball(0.12, 0xffffff, { transparent: true, opacity: 0.6 }); puff.name = "steam"; puff.userData.i = i; return puff; });
    return group(shadow(0.9), at(box(1.2, 0.08, 0.8, C.table), 0, 0.7, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => at(box(0.08, 0.7, 0.08, C.table), a * 0.52, 0.35, b * 0.32)),
      at(stick(0.24, 0.26, 0xf4f4f0, 0.42), 0, 0.87, 0), at(stick(0.38, 0.02, C.soup), 0, 1, 0), at(ball(0.08, 0xf2d44a), 0.12, 1.02, 0.05), at(ball(0.07, 0x5da04a), -0.12, 1.02, -0.08),
      at(stick(0.02, 0.6, C.dark), 0.2, 1.16, -0.1, 0, 0, -0.7), at(stick(0.035, 2.4, C.table), -0.75, 1.2, 0.3), at(stick(0.035, 2.4, C.table), 0.75, 1.2, 0.3), at(box(1.9, 0.08, 1.2, 0xd9594c), 0, 2.4, 0.1, 0.12), ...steam);
  },
  puddle: () => group(at(new THREE.Mesh(new THREE.CircleGeometry(1.1, 22), paint(C.water, { emissive: 0x1d5d86, emissiveIntensity: 0.5 })), 0, 0.075, 0, -Math.PI / 2), at(new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), paint(0xbfe6fb)), 0.25, 0.08, -0.2, -Math.PI / 2)),
  hole: () => group(at(new THREE.Mesh(new THREE.CircleGeometry(0.62, 9), paint(C.mud)), 0, 0.075, 0, -Math.PI / 2), at(new THREE.Mesh(new THREE.CircleGeometry(0.46, 11), new THREE.MeshBasicMaterial({ color: C.hole })), 0, 0.085, 0, -Math.PI / 2)),
};

function wheel() {
  const spokes = [0, 1, 2, 3].map((i) => at(box(0.02, 0.66, 0.02, 0xb8bcc4), 0, 0, 0, (i * Math.PI) / 4));
  return group(at(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 22), paint(C.dark)), 0, 0, 0, 0, Math.PI / 2), ...spokes);
}

/** The bicycle with its load. The rider is a figure of its own (D-016): one function, to be exchanged. */
function bicycle() {
  const front = wheel(), back = wheel(), bar = (a, b) => { const from = V(a), to = V(b), m = stick(0.035, from.distanceTo(to), C.frame); m.position.copy(from).add(to).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize()); return m; };
  front.position.set(0, 0.4, -0.62); back.position.set(0, 0.4, 0.55);
  const crank = group(at(box(0.03, 0.34, 0.05, 0x9aa0aa), 0.09, 0, 0), at(box(0.12, 0.04, 0.16, C.dark), 0.17, 0.17, 0), at(box(0.12, 0.04, 0.16, C.dark), -0.17, -0.17, 0)); crank.position.set(0, 0.42, 0);
  const load = new THREE.Group(); load.position.set(0, 0.85, 0.62);
  const bags = [[0, 0.16, 0, 0.62, 0.3, 0.5], [-0.32, -0.28, 0.02, 0.2, 0.46, 0.5], [0.32, -0.28, 0.02, 0.2, 0.46, 0.5], [0.02, 0.46, 0, 0.5, 0.28, 0.42], [-0.03, 0.73, 0.02, 0.36, 0.24, 0.34]]
    .map(([x, y, z, w, h, d], i) => at(box(w, h, d, C.bags[i]), x, y, z, 0, 0.06 * (i - 2)));
  load.add(...bags, at(stick(0.012, 1.1, C.dark), 0.24, 1.2, 0.1), at(box(0.3, 0.2, 0.01, C.frame), 0.39, 1.62, 0.1));
  return { body: group(shadow(0.75), front, back, crank, bar([0, 0.4, 0.55], [0, 0.42, 0]), bar([0, 0.42, 0], [0, 0.92, 0.2]), bar([0, 0.4, 0.55], [0, 0.85, 0.18]), bar([0, 0.42, 0], [0, 0.86, -0.42]), bar([0, 0.85, 0.18], [0, 0.86, -0.42]), bar([0, 0.4, -0.62], [0, 1.02, -0.4]), bar([-0.3, 1.04, -0.36], [0.3, 1.04, -0.36]), at(box(0.18, 0.07, 0.26, C.dark), 0, 0.95, 0.22), load), front, back, crank, load, bags };
}

/** A neutral figure in a round suit: nobody in particular. */
function neutral() {
  const leg = (side) => { const m = stick(0.09, 0.62, C.dark); m.userData.side = side; return m; };
  const legs = [leg(-1), leg(1)], hand = group(at(stick(0.06, 0.6, C.suit), 0, 0, -0.28, Math.PI / 2), at(box(0.32, 0.2, 0.03, C.dark), 0, 0.06, -0.62)), left = at(stick(0.06, 0.62, C.suit), -0.26, 1.24, -0.12, 1.15);
  hand.position.set(0.24, 1.42, 0);
  return { body: group(...legs, at(ball(0.34, C.suit), 0, 1.22, 0.16), at(ball(0.27, C.belly), 0, 1.2, 0.02), at(ball(0.24, C.skin), 0, 1.72, 0.08), at(ball(0.035, C.dark), -0.09, 1.75, -0.14), at(ball(0.035, C.dark), 0.09, 1.75, -0.14),
    at(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint(0xf2b134)), 0, 1.76, 0.1), left, hand), legs, hand };
}

// ---- the whole world

const SKY = [[0.9, 0x7cc4ee], [0.45, 0x8ecbe9], [0.2, 0xf3c28b], [0.02, 0xe8835c], [-0.2, 0x5a4a7d]].map(([h, color]) => [h, new THREE.Color(color)]);
const RIDER = 1; // the layer only the player sees; the phone does not film its owner

export function makeWorld() {
  const scene = new THREE.Scene(), chance = random(20261228), sky = new THREE.Color(), light = new THREE.DirectionalLight(0xfff1d8, 2.4), air = new THREE.HemisphereLight(0xdff1ff, 0x6f8f5a, 1.7);
  scene.background = sky; scene.add(light, light.target, air, ...planet(chance));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })), glow = new THREE.Mesh(new THREE.SphereGeometry(44, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.35, depthWrite: false }));
  scene.add(sun, glow);
  const clouds = Array.from({ length: 26 }, () => { const g = group(...[0, 1, 2].map((i) => at(ball(2 + chance() * 1.6, 0xffffff, { emissive: 0xb9b4b0 }), i * 2.6 - 2.6, chance(), chance()))); stand(g, chance() * LENGTH, (chance() * 2 - 1) * 90, 22 + 14 * chance(), chance() * 6); return g; });
  scene.add(...clouds);
  const bike = bicycle(), rider = neutral(), both = group(bike.body, rider.body); both.traverse((o) => o.layers.set(RIDER)); scene.add(both);
  light.layers.enable(RIDER); air.layers.enable(RIDER);
  let props = [], loose = [], turned = 0, crankAt = 0, fallen = null;

  const reset = (ride) => {
    for (const p of [...props.map((q) => q.object), ...loose.map((q) => q.object)]) scene.remove(p);
    props = ride.things.map((thing) => { const object = MAKE[thing.kind](); scene.add(object); return { thing, object, x: thing.x }; });
    loose = []; fallen = null; crankAt = 0; for (const bag of bike.bags) bag.visible = true;
  };

  function scatter(ride) { // the bags leave
    const { ahead, right, up } = axes(ride.s, ride.x), left = bike.bags.filter((b) => b.visible), dice = random(ride.steps);
    left.forEach((bag, i) => {
      const object = bag.clone(); object.layers.set(0); object.position.copy(V(place(ride.s, ride.x, 1.1))); scene.add(object);
      loose.push({ object, speed: V(mix([ride.v * (0.4 + 0.7 * dice()), ahead], [(dice() * 2 - 1) * 4, right], [3.5 + 4 * dice(), up])), spin: new THREE.Vector3(dice() * 9 - 4, dice() * 9 - 4, dice() * 9 - 4) });
      if (i >= left.length - 1 && left.length > 1) bag.visible = false; // one bag a fall is gone for good
    });
  }

  /** between: how far the picture is ahead of the last whole step. */
  function draw(ride, seconds, between, now) {
    const s = ride.s + (ride.crash ? 0 : ride.v * STEP * between), x = ride.x, { ahead, right, up } = axes(s, x), turn = Math.atan(bendTo(s)) + 0.9 * ride.lean;
    if (ride.crash && !fallen) { fallen = ride.crash; scatter(ride); }
    if (!ride.crash) fallen = null;
    const t = ride.crash ? ride.crash.at / ride.crash.seconds : 0, fly = 4 * t * (1 - t);
    stand(both, s, x, 0, turn, grade(s));
    turned += (ride.v * seconds) / 0.4; bike.front.rotation.x = bike.back.rotation.x = -turned;
    crankAt += (ride.pushes * Math.PI - crankAt) * Math.min(1, seconds * 14); bike.crank.rotation.x = -crankAt;
    bike.body.rotation.set(0, 0, -ride.lean); bike.body.position.set(0, 0, 0); rider.body.rotation.set(0, 0, -ride.lean * 0.8); rider.body.position.set(0, 0, 0);
    bike.load.rotation.z = -ride.sway * 1.3;
    if (ride.crash) {
      const side = ride.crash.side;
      bike.body.rotation.set(0, side * 5 * t, -side * (0.6 + 0.97 * Math.min(1, 4 * t))); bike.body.position.set(0, 0.8 * fly * (t < 0.6 ? 1 : 0.4), 0);
      rider.body.position.set(side * 1.3 * Math.sin(Math.PI * t), 2.1 * fly, -2.6 * Math.sin(Math.PI * t)); rider.body.rotation.set(-6.283 * Math.min(1, t * 1.25), 0, side * 1.2 * fly);
    }
    for (const leg of rider.legs) { // from the hip to its pedal
      const side = leg.userData.side, a = crankAt + (side > 0 ? 0 : Math.PI), foot = [side * 0.17, 0.42 + 0.17 * Math.cos(a), -0.17 * Math.sin(a)], hip = [side * 0.12, 0.98, 0.2], from = V(hip), to = V(ride.crash ? [side * 0.35, 0.45, 0.2 + 0.3 * Math.sin(now * 20 + side)] : foot);
      leg.position.copy(from).add(to).multiplyScalar(0.5); leg.scale.y = from.distanceTo(to) / 0.62; leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
    }
    rider.hand.rotation.set(ride.pitch, -ride.yaw, 0, "YXZ");
    for (const p of props) {
      const { thing, object } = p, d = thing.s - ride.s; object.visible = d > -40 && d < 60; if (!object.visible) continue;
      const moved = thing.x - p.x; p.x = thing.x;
      const toYou = Math.atan2(ride.x - thing.x, d < 0 ? 1 : -1) , walking = Math.abs(moved) > 1e-5;
      if (thing.kind === "goat") {
        stand(object, thing.s, thing.x, walking ? 0.08 * Math.abs(Math.sin(now * 14)) : 0, walking ? (moved > 0 ? 1.57 : -1.57) : thing.x > bend(thing.s) ? -1.2 : 1.2);
        for (const part of object.children) { if (part.name === "head") part.rotation.x = 0.25 * Math.sin(now * 2 + thing.s); if (part.name === "leg") part.rotation.x = walking ? 0.6 * Math.sin(now * 14 + part.position.x * 9 + part.position.z * 5) : 0; }
      } else if (thing.kind === "fan") {
        stand(object, thing.s, thing.x, thing.happy ? 0.35 * Math.abs(Math.sin(now * 8)) : 0, toYou);
        for (const part of object.children) if (part.name === "arm") part.rotation.set(thing.happy || part.userData.side > 0 ? -0.4 : 2.7, 0, part.userData.side * (thing.happy ? -0.5 + 0.3 * Math.sin(now * 16) : -0.15 + 0.2 * Math.sin(now * 5)));
      } else stand(object, thing.s, thing.x, 0, thing.kind === "soup" ? (thing.x > bend(thing.s) ? -1.2 : 1.2) : 0);
      for (const part of object.children) if (part.name === "steam") { const q = (now * 0.45 + part.userData.i / 3) % 1; part.position.set(0.1 * Math.sin(now * 2 + part.userData.i * 2), 1.1 + 0.8 * q, 0); part.scale.setScalar(0.5 + q); part.material.opacity = 0.65 * (1 - q); }
    }
    for (const bag of loose) {
      const low = bag.object.position.length(), floor = PLANET + ground(ride.s) + 0.18;
      if (bag.still) continue;
      const down = bag.object.position.clone().normalize(); bag.speed.addScaledVector(down, -13 * seconds); bag.object.position.addScaledVector(bag.speed, seconds);
      bag.object.rotation.x += bag.spin.x * seconds; bag.object.rotation.y += bag.spin.y * seconds; bag.object.rotation.z += bag.spin.z * seconds;
      if (low < floor && bag.speed.dot(down) < 0) { bag.speed.addScaledVector(down, -1.45 * bag.speed.dot(down)).multiplyScalar(0.6); bag.spin.multiplyScalar(0.5); if (bag.speed.length() < 0.7) bag.still = true; }
    }
    // the sky follows the sun
    const h = sunHeight(s); let i = 1; while (i < SKY.length - 1 && h < SKY[i][0]) i++;
    const [h0, c0] = SKY[i - 1], [h1, c1] = SKY[i]; sky.copy(c0).lerp(c1, Math.min(1, Math.max(0, (h0 - h) / (h0 - h1))));
    const sunAt = V(sunPoint(ride)); sun.position.copy(sunAt); glow.position.copy(sunAt);
    sun.material.color.setHex(h < 0.3 ? 0xffb35c : 0xfff3c4);
    const here = V(place(s, x, 0)); light.target.position.copy(here); light.position.copy(here).addScaledVector(V(up), 40 + 60 * Math.max(0, h)).add(sunAt.sub(here).multiplyScalar(0.2));
    light.intensity = 1.5 + 1.1 * Math.max(0, Math.min(1, h * 2)); light.color.setHex(h < 0.3 ? 0xffc28a : 0xfff1d8); air.intensity = 1.35 + 0.4 * Math.max(0, h);
  }

  return { scene, draw, reset, RIDER };
}

