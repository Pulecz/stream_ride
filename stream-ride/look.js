// The comic look (DESIGN 7.8): shading in three steps, dark outlines, a sky that turns to evening, and small bits that fly.
// A figure is melted into one mesh with its outline inside, so it costs one drawing call, however many shapes it is made of.
import * as THREE from "./vendor/three/three.module.js";

const steps = new THREE.DataTexture(new Uint8Array([70, 95, 200, 255]), 4, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
const INK = new THREE.Color(0x231a2c), drawnWithInk = [];
let inked = true;

/** A shape before it is melted. ink: how thick its outline is, 0 for none; without it the figure decides. */
export const shape = (geometry, color, ink) => { const mesh = new THREE.Mesh(geometry, toon); mesh.userData = { color, ink }; return mesh; };
export const box = (w, h, d, color, ink) => shape(new THREE.BoxGeometry(w, h, d), color, ink);
export const ball = (r, color, x = 1, y = 1, z = 1, ink) => shape(new THREE.SphereGeometry(r, ...(r < 0.08 ? [7, 5] : r < 0.17 ? [9, 7] : r < 0.6 ? [12, 8] : [18, 12])).scale(x, y, z), color, ink);
export const stick = (r, h, color, top = r, ink = undefined, sides = 10) => shape(new THREE.CylinderGeometry(top, r, h, sides), color, ink);
export const disc = (r, color, sides = 20) => shape(new THREE.CircleGeometry(r, sides).rotateX(-Math.PI / 2), color, 0);
export const ring = (r, thick, color, sides = 22) => shape(new THREE.TorusGeometry(r, thick, 8, sides), color);
export const at = (object, x, y, z, rx = 0, ry = 0, rz = 0) => { object.position.set(x, y, z); object.rotation.set(rx, ry, rz); return object; };
export const group = (...parts) => { const g = new THREE.Group(); if (parts.length) g.add(...parts); return g; };
/** A part that moves by itself keeps its name and its place. */
export const named = (name, userData, ...parts) => { const g = group(...parts); g.name = name; g.userData = userData ?? {}; return g; };
/** A shape with a material of its own: lamps, steam, glass. */
export const lit = (name, geometry, color, more = {}) => { const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, ...more })); mesh.name = name; mesh.userData = { own: true }; return mesh; };

/** The outline of one shape: the same triangles, pushed outwards and turned inside out, so that only their far side is seen. */
function hull(position, normal, index, thick) {
  const key = (i) => `${Math.round(position.getX(i) * 2000)},${Math.round(position.getY(i) * 2000)},${Math.round(position.getZ(i) * 2000)}`, corners = new Map(), out = [], n = new THREE.Vector3(), sum = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) { const k = key(i), all = corners.get(k) ?? corners.set(k, []).get(k); n.fromBufferAttribute(normal, i); if (!all.some((o) => o.dot(n) > 0.999)) all.push(n.clone()); }
  for (let i = 0; i < position.count; i++) {
    const all = corners.get(key(i)); sum.set(0, 0, 0); for (const o of all) sum.add(o); if (sum.lengthSq() < 1e-6) sum.copy(all[0]); sum.normalize();
    const far = thick / Math.max(0.5, Math.min(...all.map((o) => o.dot(sum)))); out.push(position.getX(i) + sum.x * far, position.getY(i) + sum.y * far, position.getZ(i) + sum.z * far);
  }
  const turned = []; for (let i = 0; i < index.length; i += 3) turned.push(index[i], index[i + 2], index[i + 1]);
  return { points: out, index: turned };
}

/** Many shapes into one geometry: first what they are, then their outlines, so that a slow device can leave those out. */
export function melt(parts, ink) {
  const points = [], normals = [], colors = [], solid = [], lines = [], c = new THREE.Color();
  const outlines = [];
  for (const { geometry, matrix, color, ink: own } of parts) {
    const g = geometry.clone().applyMatrix4(matrix), p = g.attributes.position, n = g.attributes.normal, from = points.length / 3, index = g.index ? [...g.index.array] : Array.from({ length: p.count }, (_, i) => i), thick = own ?? ink;
    if (matrix.determinant() < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    c.set(color); for (let i = 0; i < p.count; i++) { points.push(p.getX(i), p.getY(i), p.getZ(i)); normals.push(n.getX(i), n.getY(i), n.getZ(i)); colors.push(c.r, c.g, c.b); }
    for (const i of index) solid.push(from + i);
    if (thick) outlines.push([hull(p, n, index, thick), n]);
  }
  for (const [o, n] of outlines) { const from = points.length / 3; points.push(...o.points); for (let i = 0; i < n.count; i++) { normals.push(n.getX(i), n.getY(i), n.getZ(i)); colors.push(INK.r, INK.g, INK.b); } for (const i of o.index) lines.push(from + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3)); g.setIndex([...solid, ...lines]);
  g.userData.solid = solid.length; if (lines.length) drawnWithInk.push(g); if (!inked) g.setDrawRange(0, solid.length); return g;
}
export function outlines(on) { inked = on; for (const g of drawnWithInk) g.setDrawRange(0, on ? Infinity : g.userData.solid); }

const flat = (root) => { const parts = [], walk = (o, matrix) => { for (const child of o.children) { if (child.name) continue; child.updateMatrix(); const m = matrix.clone().multiply(child.matrix); if (child.isMesh) parts.push({ geometry: child.geometry, matrix: m, ...child.userData }); walk(child, m); } }; walk(root, new THREE.Matrix4()); return parts; };
export const melted = (root, ink = 0.028) => melt(flat(root), ink); // for things that stand there in hundreds
/** A figure: one mesh for all that keeps still, and one for each part with a name. */
export function bake(root, ink = 0.028) {
  const out = new THREE.Group(), parts = flat(root); out.name = root.name; out.userData = root.userData; out.position.copy(root.position); out.rotation.copy(root.rotation); out.scale.copy(root.scale);
  if (parts.length) { const mesh = new THREE.Mesh(melt(parts, ink), toon); mesh.castShadow = mesh.receiveShadow = true; out.add(mesh); }
  for (const child of [...root.children]) if (child.name) out.add(child.userData.own ? child : bake(child, ink));
  return out;
}

// ---- the sky

export function makeSky() {
  const uniforms = { up: { value: new THREE.Vector3(0, 1, 0) }, sun: { value: new THREE.Vector3(0, 1, 0) }, high: { value: new THREE.Color() }, low: { value: new THREE.Color() }, shine: { value: new THREE.Color() }, disc: { value: new THREE.Color() }, stars: { value: 0 }, now: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }",
    fragmentShader: `varying vec3 way; uniform vec3 up, sun, high, low, shine, disc; uniform float stars, now;
      float dice(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main() {
        vec3 d = normalize(way); float h = dot(d, up), near = max(0.0, dot(d, sun));
        vec3 c = mix(low, high, smoothstep(-0.2, 0.7, h));
        c += shine * (0.5 * pow(near, 5.0) + 0.1 * step(0.955, near) + 0.12 * step(0.982, near));
        vec3 q = d * 60.0, cell = floor(q); float r = dice(cell);
        if (r > 0.982) c += stars * smoothstep(0.02, 0.35, h) * (0.65 + 0.35 * sin(now * 2.0 + r * 900.0)) * (1.0 - smoothstep(0.06, 0.24, length(fract(q) - 0.5)));
        c = mix(c, disc, smoothstep(0.9958, 0.9963, near));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, uniforms };
}

// ---- grass that moves

export const breeze = { now: { value: 0 }, strong: { value: 0.12 }, side: { value: 1 } };
export function windy(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.windNow = breeze.now; shader.uniforms.windStrong = breeze.strong; shader.uniforms.windSide = breeze.side;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float windNow, windStrong, windSide;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float bends = position.y * position.y * windStrong; float where = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.5;
          transformed.x += bends * (windSide * 0.6 + sin(windNow * 2.6 + where)); transformed.z += bends * 0.6 * sin(windNow * 1.9 + where * 1.7);
        #endif`);
  };
  return material;
}

// ---- small bits: dust, smoke, confetti, drops, fireworks

export function makeBits(geometry, material, most) {
  const mesh = new THREE.InstancedMesh(geometry, material, most), live = [], dummy = new THREE.Object3D(), down = new THREE.Vector3(), tint = new THREE.Color(), upright = new THREE.Vector3(0, 1, 0); let made = 0;
  mesh.setColorAt(0, tint); mesh.frustumCulled = false; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return {
    mesh, clear() { live.length = mesh.count = 0; }, get count() { return live.length; },
    /** at, speed: vectors; pull: how much it falls; grow: size a second; thin: how much air stops it; along: it points where it flies, as rain does. */
    add(bit) { if (live.length >= most) live.shift(); live.push({ size: 0.2, grow: 0, life: 1, color: 0xffffff, pull: 0, thin: 0, spin: 0, age: 0, turn: made++ % 100, ...bit }); },
    step(seconds) {
      for (let i = live.length - 1; i >= 0; i--) if ((live[i].age += seconds) > live[i].life) live.splice(i, 1);
      live.forEach((b, i) => {
        if (b.pull) b.speed.addScaledVector(down.copy(b.at).normalize(), -b.pull * seconds);
        if (b.thin) b.speed.multiplyScalar(Math.max(0, 1 - b.thin * seconds));
        b.at.addScaledVector(b.speed, seconds); dummy.position.copy(b.at); if (b.along) dummy.quaternion.setFromUnitVectors(upright, down.copy(b.speed).normalize()); else dummy.rotation.set(b.spin * b.age + b.turn, b.spin * 0.7 * b.age, b.turn);
        const left = 1 - b.age / b.life; dummy.scale.setScalar(Math.max(0.001, (b.size + b.grow * b.age) * Math.min(1, 3 * left, 0.3 + 9 * b.age))); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); mesh.setColorAt(i, tint.setHex(b.color));
      });
      mesh.count = live.length; if (live.length) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    },
  };
}
