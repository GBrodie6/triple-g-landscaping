import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildMower } from "./mower";

/**
 * Owen's lawn photo with the grass grown back, and a mower that cuts it. The
 * camera is matched to the photo, so the mower and the grass sit in it. Every
 * picture depends only on how far the mower has driven, in metres: scroll back
 * and the grass stands up again.
 */

/** The photo is 1500 by 1900; the canvas covers it from y = TOP down. */
export const PHOTO = { w: 1500, h: 1900, top: 760 };
const LAWN_TOP = 900;
/** Where the mowing stripes meet, the focal length, and the camera height. */
const EYE = { x: 727, y: 612, f: 1500, h: 3.3 };
/** Width of one stripe in the photo, and the middle of the first one. */
const LANE = 1.3;
const FIRST = 3.54;
const LANES = 8;
const TURN = LANE / 2;
/** The first pass runs along the near edge; the stripes start past it. */
const EDGE = 4.5;
const NEAR = EDGE + TURN + 0.05;
const CELL = 0.05;
const MAP = { x0: -7.6, x1: 5.2, z0: 3.5, z1: 17.6 };

type Spot = { x: number; z: number; a: number; turn: number };

const toPhoto = (x: number, z: number) => ({ x: EYE.x + (EYE.f * x) / z, y: EYE.y + (EYE.f * EYE.h) / z });

/** The whole drive as evenly spaced spots. `a` is the heading: 0 is away. */
function route(top: (x: number) => number) {
  const step = 0.04;
  const out: Spot[] = [];
  const line = (x0: number, z0: number, x1: number, z1: number) => {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const a = Math.atan2(x1 - x0, z1 - z0);
    for (let s = 0; s < d; s += step) out.push({ x: x0 + ((x1 - x0) * s) / d, z: z0 + ((z1 - z0) * s) / d, a, turn: 0 });
  };
  /** Round a point. dir 1 is clockwise seen from above. */
  const bend = (cx: number, cz: number, from: number, by: number, dir: 1 | -1) => {
    const n = Math.round((Math.abs(by) * TURN) / step);
    for (let i = 0; i < n; i++) {
      const h = from + (by * i) / n;
      // Heading h; the centre is on the inside of the turn.
      out.push({ x: cx - Math.cos(h) * TURN * dir, z: cz + Math.sin(h) * TURN * dir, a: h, turn: dir * Math.sin((Math.PI * (i + 0.5)) / n) });
    }
  };
  line(-4.4, EDGE, FIRST - TURN, EDGE);
  bend(FIRST - TURN, EDGE + TURN, Math.PI / 2, -Math.PI / 2, -1);
  for (let i = 0; i < LANES; i++) {
    const x = FIRST - i * LANE;
    // A pair of stripes shares one turn, so both stop at the same height.
    const pair = i - (i % 2);
    const far = Math.min(top(FIRST - pair * LANE), top(FIRST - (pair + 1) * LANE));
    if (i % 2) {
      line(x, far, x, i === LANES - 1 ? EDGE - 1.6 : NEAR);
      if (i < LANES - 1) bend(x - TURN, NEAR, -Math.PI, Math.PI, 1);
    } else {
      line(x, NEAR, x, far);
      bend(x - TURN, far, 0, -Math.PI, -1);
    }
  }
  return { spots: out, step };
}

const NOISE = `
  float cloud(vec2 p, float s) {
    p = p * 0.16 + vec2(s * 0.052, s * 0.012);
    float n = sin(p.x * 2.1 + sin(p.y * 1.7)) + sin(p.y * 2.6 - p.x * 1.1 + 1.3) + 0.6 * sin(p.x * 4.3 + p.y * 3.7);
    return smoothstep(0.5, 1.7, n);
  }`;
const cloudAt = (x: number, z: number, s: number) => {
  const p = x * 0.16 + s * 0.052;
  const q = z * 0.16 + s * 0.012;
  const n = Math.sin(p * 2.1 + Math.sin(q * 1.7)) + Math.sin(q * 2.6 - p * 1.1 + 1.3) + 0.6 * Math.sin(p * 4.3 + q * 3.7);
  const t = Math.min(1, Math.max(0, (n - 0.5) / 1.2));
  return t * t * (3 - 2 * t);
};

export type Mow = {
  /** Splits the scroll over the drive for the part of the photo on screen (x from left to right, in photo pixels). */
  pace: (left: number, right: number) => { length: number; at: (u: number) => number };
  size: (w: number, dpr: number) => void; draw: (far: number, day: number) => void; dispose: () => void };

export async function mowScene(canvas: HTMLCanvasElement, src: string, light: boolean): Promise<Mow> {
  const img = new Image();
  img.src = src;
  await img.decode();

  /* ---- what is lawn, and what colour it is ---- */
  const small = document.createElement("canvas");
  small.width = 600;
  small.height = 400;
  const sg = small.getContext("2d", { willReadFrequently: true })!;
  sg.drawImage(img, 0, 0, 600, 400);
  const px = sg.getImageData(0, 0, 600, 400).data;
  const look = (x: number, z: number) => {
    const p = toPhoto(x, z);
    const u = Math.round((p.x / PHOTO.w) * 600);
    const v = Math.round(((p.y - LAWN_TOP) / (PHOTO.h - LAWN_TOP)) * 400);
    if (u < 0 || u > 599 || v < 0 || v > 399) return -1;
    return (v * 600 + u) * 4;
  };
  const { spots, step } = route((x) => {
    let z = NEAR + 2;
    for (let t = z; t < MAP.z1; t += 0.05) {
      const p = toPhoto(x, t);
      if (p.x < 0 || p.x > PHOTO.w) { z = t; continue; }
      const i = look(x, t);
      if (i < 0 || px[i + 3] < 200) break;
      z = t;
    }
    return z - TURN - 0.45;
  });
  const total = (spots.length - 1) * step;

  /* ---- when each bit of ground is cut ---- */
  const cols = Math.round((MAP.x1 - MAP.x0) / CELL);
  const rows = Math.round((MAP.z1 - MAP.z0) / CELL);
  const cut = new Float32Array(cols * rows).fill(-1);
  spots.forEach((s, i) => {
    const sin = Math.sin(s.a);
    const cos = Math.cos(s.a);
    for (let w = -LANE / 2 - 0.05; w <= LANE / 2 + 0.05; w += CELL * 0.7) for (let l = -0.1; l <= 0.18; l += CELL * 0.7) {
      const c = Math.floor((s.x + cos * w + sin * l - MAP.x0) / CELL);
      const r = Math.floor((s.z - sin * w + cos * l - MAP.z0) / CELL);
      if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      const k = r * cols + c;
      if (cut[k] < 0) cut[k] = i * step;
    }
  });
  // Edges the deck never reaches go with the grass next to them.
  let open: number[] = [];
  for (let k = 0; k < cut.length; k++) if (cut[k] >= 0) open.push(k);
  while (open.length) {
    const next: number[] = [];
    for (const k of open) {
      const c = k % cols;
      for (const j of [c ? k - 1 : -1, c < cols - 1 ? k + 1 : -1, k - cols, k + cols]) {
        if (j < 0 || j >= cut.length || cut[j] >= 0) continue;
        cut[j] = cut[k] + 0.03;
        next.push(j);
      }
    }
    open = next;
  }
  const cutAt = (x: number, z: number) => {
    const c = Math.min(cols - 1, Math.max(0, Math.floor((x - MAP.x0) / CELL)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor((z - MAP.z0) / CELL)));
    return cut[r * cols + c];
  };

  /* ---- renderer and camera ---- */
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  gl.setClearColor(0, 0);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  const cam = new THREE.PerspectiveCamera();
  const n = 0.5;
  const k = n / EYE.f;
  cam.projectionMatrix.makePerspective(-EYE.x * k, (PHOTO.w - EYE.x) * k, (EYE.y - PHOTO.top) * k, (EYE.y - PHOTO.h) * k, n, 40);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.position.set(0, EYE.h, 0);
  cam.updateMatrixWorld();

  const uniforms = { uFar: { value: 0 }, uDay: { value: 0 }, uAt: { value: new THREE.Vector4(0, 5, 0, 1) } };

  /* ---- the long grass lying flat, from the photo, until it is cut ---- */
  const photo = new THREE.Texture(img);
  photo.needsUpdate = true;
  photo.minFilter = THREE.LinearFilter;
  photo.generateMipmaps = false;
  const half = new Uint16Array(cut.length);
  for (let i = 0; i < cut.length; i++) half[i] = THREE.DataUtils.toHalfFloat(cut[i]);
  const map = new THREE.DataTexture(half, cols, rows, THREE.RedFormat, THREE.HalfFloatType);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const flat = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    // Not marked transparent, so it is drawn before everything else.
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { ...uniforms, uPhoto: { value: photo }, uCut: { value: map } },
      vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D uPhoto, uCut; uniform float uFar; varying vec2 v;
        ${NOISE}
        void main() {
          vec2 p = vec2(v.x * ${PHOTO.w}.0, mix(${PHOTO.h}.0, ${PHOTO.top}.0, v.y));
          if (p.y < ${LAWN_TOP}.0) discard;
          float z = ${(EYE.f * EYE.h).toFixed(1)} / (p.y - ${EYE.y}.0);
          float x = (p.x - ${EYE.x}.0) * z / ${EYE.f}.0;
          vec4 c = texture2D(uPhoto, vec2(p.x / ${PHOTO.w}.0, 1.0 - (p.y - ${LAWN_TOP}.0) / ${PHOTO.h - LAWN_TOP}.0));
          float at = texture2D(uCut, vec2((x - ${MAP.x0.toFixed(2)}) / ${(MAP.x1 - MAP.x0).toFixed(2)}, (z - ${MAP.z0.toFixed(2)}) / ${(MAP.z1 - MAP.z0).toFixed(2)})).r;
          float tall = smoothstep(-0.02, 0.05, at - uFar);
          // Uncut ground is in the shade of its own long grass.
          vec3 g = c.rgb * vec3(0.62, 0.72, 0.5) * (1.0 - cloud(vec2(x, z), uFar) * 0.26);
          // A fresh cut is a touch brighter for a moment behind the deck.
          float fresh = (1.0 - tall) * exp(-(uFar - at) * 0.5) * 0.16;
          float shade = cloud(vec2(x, z), uFar) * 0.24 * (1.0 - tall);
          vec4 cutPart = vec4(vec3(0.72, 0.86, 0.38) * fresh, fresh * 0.4 + shade * (1.0 - fresh));
          vec4 tallPart = vec4(g, 1.0);
          gl_FragColor = mix(cutPart, tallPart, tall) * c.a;
        }`,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      toneMapped: false,
    }),
  );
  flat.frustumCulled = false;
  flat.renderOrder = -2;
  scene.add(flat);

  /* ---- blades: planted evenly across the picture, thicker far away ---- */
  const want = light ? 56000 : 120000;
  const at = new Float32Array(want * 4);
  const tint = new Float32Array(want * 3);
  let count = 0;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let tries = 0; count < want && tries < want * 4; tries++) {
    const y = LAWN_TOP + 4 + (PHOTO.h + 90 - LAWN_TOP) * rnd() ** 1.45;
    const z = (EYE.f * EYE.h) / (y - EYE.y);
    const x = ((rnd() * (PHOTO.w + 60) - 30 - EYE.x) * z) / EYE.f;
    let i = look(x, z);
    if (i < 0) i = look(Math.max(-EYE.x + 4, Math.min(PHOTO.w - EYE.x - 4, (x * EYE.f) / z)) * z / EYE.f, Math.max(z, (EYE.f * EYE.h) / (PHOTO.h - 6 - EYE.y)));
    if (i < 0 || px[i + 3] < 150) continue;
    at.set([x, z, cutAt(x, z), rnd()], count * 4);
    const b = 0.82 + rnd() * 0.42;
    // The photo's own colour here, evened out, with a few dry blades among them.
    const dry = rnd() < 0.05 ? 1 : 0;
    const mixed = (v: number, even: number, straw: number) => ((v * 0.45 + even * 0.55) * (1 - dry * 0.6) + straw * dry * 0.6) * b / 255;
    tint.set([mixed(px[i], 104, 190), mixed(px[i + 1], 128, 172), mixed(px[i + 2], 50, 104)], count * 3);
    count++;
  }
  const blade = new THREE.InstancedBufferGeometry();
  blade.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -0.72, 0.55, 0, 0.72, 0.55, 0, 0, 1, 0]), 3));
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  blade.setAttribute("aAt", new THREE.InstancedBufferAttribute(at.subarray(0, count * 4), 4));
  blade.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint.subarray(0, count * 3), 3));
  blade.instanceCount = count;
  const grass = new THREE.Mesh(
    blade,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms,
      vertexShader: `
        attribute vec4 aAt; attribute vec3 aTint; uniform float uFar; uniform vec4 uAt; varying vec3 vC;
        ${NOISE}
        void main() {
          float age = uFar - aAt.z;
          float r = aAt.w; float r2 = fract(r * 91.7); float r3 = fract(r * 37.3);
          // Thick and thin patches, as a lawn grows.
          float patchy = 0.5 + 0.5 * sin(aAt.x * 2.3 + sin(aAt.y * 1.9) * 1.4) * sin(aAt.y * 1.6 + aAt.x * 0.7);
          float tall = 0.07 + 0.055 * r2 + 0.045 * patchy;
          // Cut inside the deck. What is left is short, and melts into the photo.
          float standing = 1.0 - smoothstep(0.0, 0.05, age);
          float stub = (0.018 + 0.014 * r2) * (1.0 - smoothstep(1.2, 5.0, age));
          float h = mix(stub, tall, standing);
          float w = 0.0043 * (0.7 + 0.7 * r3) * (1.0 + aAt.y * 0.1) * (0.25 + 0.75 * step(0.004, h));
          // Where this blade is, seen from the driver's seat.
          vec2 d = aAt.xy - uAt.xy;
          vec2 ahead = uAt.zw; vec2 side = vec2(uAt.w, -uAt.z);
          float l = dot(d, ahead); float s = dot(d, side); float e = abs(s);
          // The front frame pushes the grass over before the deck reaches it.
          float push = smoothstep(1.2, 0.62, l) * smoothstep(-0.2, 0.1, l) * smoothstep(0.76, 0.56, e) * standing;
          // The front wheels roll it flat.
          float roll = smoothstep(0.14, 0.05, abs(e - 0.52)) * smoothstep(0.84, 0.7, l) * smoothstep(-0.2, 0.1, l) * standing;
          // Grass beside the deck leans off it.
          float brush = smoothstep(0.98, 0.68, e) * smoothstep(1.0, 0.5, l) * smoothstep(-1.4, -0.4, l) * standing * (1.0 - push);
          float sway = sin(uFar * 1.3 + aAt.x * 1.9 + aAt.y * 1.3) * 0.012;
          float t = position.y;
          float bend = t * t;
          vec2 lean = vec2((r - 0.5) * 0.105 + sway, (r3 - 0.5) * 0.08) * h * 9.0;
          lean += ahead * h * (push * 0.95 + roll * 0.8);
          lean += side * sign(s) * brush * h * 0.55;
          float down = 1.0 - push * 0.42 - roll * 0.42;
          vec2 g = aAt.xy + lean * bend;
          vec3 p = vec3(g.x + position.x * w, t * h * down, -g.y);
          float sun = mix(0.34, 1.12, t) + (r2 - 0.5) * 0.16;
          sun = mix(1.02, sun, standing) * (1.0 - 0.3 * push * (1.0 - t));
          vC = aTint * sun * (1.0 - cloud(aAt.xy, uFar) * 0.26);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: "varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }",
      toneMapped: false,
    }),
  );
  grass.frustumCulled = false;
  scene.add(grass);

  /* ---- clippings, thrown out of the chute on the right ---- */
  const every = light ? 0.011 : 0.0055;
  const bits = Math.floor(total / every);
  const from = new Float32Array(bits * 4);
  const right = new Float32Array(bits * 3);
  for (let i = 0; i < bits; i++) {
    const s = i * every;
    const p = spots[Math.min(spots.length - 1, Math.floor(s / step))];
    from.set([p.x + Math.cos(p.a) * 0.7, p.z - Math.sin(p.a) * 0.7, s, rnd()], i * 4);
    right.set([Math.cos(p.a), -Math.sin(p.a), rnd()], i * 3);
  }
  const bit = new THREE.InstancedBufferGeometry();
  bit.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.004, -0.024, 0, 0.004, -0.02, 0, 0.001, 0.028, 0]), 3));
  bit.setAttribute("aFrom", new THREE.InstancedBufferAttribute(from, 4));
  bit.setAttribute("aRight", new THREE.InstancedBufferAttribute(right, 3));
  bit.instanceCount = bits;
  const spray = new THREE.Mesh(
    bit,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms,
      vertexShader: `
        attribute vec4 aFrom; attribute vec3 aRight; uniform float uFar; varying vec3 vC;
        void main() {
          float age = uFar - aFrom.z;
          float t = clamp(age / 1.15, 0.0, 1.0);
          float q = aRight.z; float q2 = fract(q * 57.3);
          // Out of the chute low and wide, then down onto the cut lawn, where the
          // bits lie for a while before they sink in.
          float go = (0.1 + 1.25 * pow(aFrom.w, 0.8)) * (1.0 - (1.0 - t) * (1.0 - t));
          float y = max(0.012, 0.12 + (0.2 + 0.55 * q) * t - (0.34 + 0.62 * q) * t * t);
          float gone = smoothstep(2.0, 7.0, age + q2 * 2.0);
          float a = min(t, 0.96) * 15.0 * (q - 0.5) + aFrom.w * 6.3;
          float lie = step(y, 0.0125);
          vec2 b = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * (0.55 + 0.6 * q2) * (1.0 + aFrom.y * 0.05) * (1.0 - gone);
          b.y *= mix(1.0, 0.45, lie);
          vec2 g = aFrom.xy + aRight.xy * go + vec2(-aRight.y, aRight.x) * (q - 0.62) * 0.75 * t;
          vC = mix(vec3(0.30, 0.42, 0.12), vec3(0.60, 0.70, 0.29), q2) * mix(1.0, 0.86, lie);
          gl_Position = projectionMatrix * viewMatrix * vec4(g.x + b.x, y + b.y, -g.y, 1.0);
          if (age < 0.0 || gone >= 1.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: "varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }",
      toneMapped: false,
    }),
  );
  spray.frustumCulled = false;
  scene.add(spray);

  /* ---- mower, sun, and the shadow on the lawn ---- */
  const mower = buildMower();
  const place = new THREE.Group();
  place.add(mower.group);
  scene.add(place);
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(light ? 1024 : 2048, light ? 1024 : 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.012;
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 12 });
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(7, 7).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.5, color: 0x0a1405, depthWrite: false }));
  ground.receiveShadow = true;
  ground.renderOrder = -1;
  scene.add(ground);
  // The dark patch right under a machine, which the sun's shadow alone leaves out.
  const under = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.9).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec2 v; void main() { vec2 q = max(abs(v) - vec2(0.42, 0.5), 0.0) / vec2(0.58, 0.5); float a = 1.0 - smoothstep(0.0, 1.0, length(q)); gl_FragColor = vec4(0.03, 0.06, 0.01, a * a * 0.62); }",
      toneMapped: false,
    }),
  );
  under.position.set(0, 0.008, 0.22);
  under.renderOrder = -1;
  place.add(under);
  const dawn = new THREE.Color(1, 0.86, 0.68);
  const noon = new THREE.Color(1, 0.97, 0.9);

  let turn = 0;
  let last = -1;
  const draw = (far: number, day: number) => {
    const f = Math.min(total, Math.max(0, far)) / step;
    const i = Math.min(spots.length - 2, Math.floor(f));
    const a = spots[i];
    const b = spots[i + 1];
    const t = f - i;
    // Shortest way round between two headings.
    const da = Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a));
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    place.position.set(x, 0, -z);
    place.rotation.y = -(a.a + da * t);
    const moved = last < 0 ? 1 : Math.min(1, Math.abs(far - last) * 4);
    turn += (a.turn - turn) * Math.max(0.12, moved * 0.5);
    last = far;
    mower.pose(far, turn);
    // The sun climbs and swings from the left to the right as the day goes on.
    const az = -1.15 + day * 2.1;
    const el = 0.62 + Math.sin(day * Math.PI) * 0.5;
    sun.position.set(x + Math.sin(az) * Math.cos(el) * 6, Math.sin(el) * 6, -z + Math.cos(az) * Math.cos(el) * 6);
    sun.target.position.set(x, 0, -z);
    const shade = cloudAt(x, z, far);
    sun.color.lerpColors(dawn, noon, Math.min(1, day * 1.8));
    sun.intensity = 4.6 * (1 - shade * 0.62);
    scene.environmentIntensity = 0.5 - shade * 0.1;
    ground.position.set(x, 0.004, -z);
    (ground.material as THREE.ShadowMaterial).opacity = 0.52 * (1 - shade * 0.6);
    uniforms.uAt.value.set(x, z, Math.sin(a.a + da * t), Math.cos(a.a + da * t));
    uniforms.uFar.value = far;
    uniforms.uDay.value = day;
    gl.render(scene, cam);
  };

  // Stretches where the mower is out of the picture go by quickly.
  const pace = (left: number, right: number) => {
    const sum = new Float32Array(spots.length);
    for (let i = 1; i < spots.length; i++) {
      const p = toPhoto(spots[i].x, spots[i].z);
      const wide = (0.8 * EYE.f) / spots[i].z;
      const seen = p.x + wide > left && p.x - wide < right && p.y < PHOTO.h + 60;
      sum[i] = sum[i - 1] + (seen ? step : step * 0.1);
    }
    const length = sum[spots.length - 1];
    const at = (u: number) => {
      const v = Math.min(1, Math.max(0, u)) * length;
      let lo = 0;
      let hi = spots.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (sum[mid] > v) hi = mid;
        else lo = mid;
      }
      return (lo + (v - sum[lo]) / Math.max(1e-6, sum[hi] - sum[lo])) * step;
    };
    return { length, at };
  };

  return {
    pace,
    size: (w, dpr) => {
      gl.setPixelRatio(dpr);
      gl.setSize(w, (w * (PHOTO.h - PHOTO.top)) / PHOTO.w, false);
    },
    draw,
    dispose: () => {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) for (const q of [m.material].flat()) q.dispose();
      });
      photo.dispose();
      map.dispose();
      scene.environment?.dispose();
      gl.dispose();
    },
  };
}
