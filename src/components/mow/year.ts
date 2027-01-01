import * as THREE from "three";
import { buildTruck } from "./truck";

/**
 * Owen's yard outside mowing season, drawn over the photo: leaves come down and
 * get blown off, a truck plows the drive in the snow, or the bed along it is
 * mulched and planted. Everything follows the scroll, so it runs backwards too.
 * Only falling snow, drifting leaves and the truck's light move by the clock.
 *
 * Positions are in pixels of the wide photo, 2400 by 1900. The tall photo is the
 * part of it from x = 450 to 1950.
 */
const EYE = { x: 1177, y: 612, f: 1500, h: 3.3 };
const EH = EYE.f * EYE.h;

/** Where things are this frame. Each number runs from 0 to 1. */
export type Moment = {
  leaves: number;
  color: number;
  gust: number;
  snow: number;
  flakes: number;
  dusk: number;
  truck: number;
  spring: number;
  mulch: number;
  grow: number;
};
/** Left edge of the scene on screen, its top, and how many screen pixels one photo pixel takes. */
export type View = { left: number; top: number; scale: number };

const GROUND = `
  vec2 ground(vec2 p) { float z = ${EH.toFixed(1)} / (p.y - ${EYE.y}.0); return vec2((p.x - ${EYE.x}.0) * z / ${EYE.f}.0, z); }
  float edge(float z) { return 6.43 - 0.36 * z + 0.0095 * z * z; }`;
const edge = (z: number) => 6.43 - 0.36 * z + 0.0095 * z * z;
/** The way the truck goes down the drive. */
const WAY = new THREE.Vector2(0.4, -0.917);

const NOISE = `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 1.7) * 0.22; }`;

export async function yearScene(canvas: HTMLCanvasElement, src: string, wide: boolean, light: boolean) {
  const photo = new Image();
  photo.src = src;
  const mask = new Image();
  mask.src = "/images/hero/yard-mask.webp";
  await Promise.all([mask.decode(), photo.decode()]);

  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  gl.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera();
  cam.position.set(0, EYE.h, 0);
  cam.updateMatrixWorld();
  // Copied at their real size: three measures an image in the page by how big it is shown.
  const tex = (img: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  };
  const u = {
    uPhoto: { value: tex(photo) },
    uMask: { value: tex(mask) },
    uView: { value: new THREE.Vector4(0, 0, 1, 1) },
    uTime: { value: 0 },
    uColor: { value: 0 },
    uSnow: { value: 0 },
    uDusk: { value: 0 },
    uSpring: { value: 0 },
    uMulch: { value: 0 },
    uGrow: { value: 0 },
    uLeaves: { value: 0 },
    uGust: { value: 0 },
    uFlakes: { value: 0 },
    uBlade: { value: -100 },
    uTruck: { value: new THREE.Vector4(0, 50, 0, 1) },
    uPtr: { value: new THREE.Vector3(0, 0, 0) },
  };
  const over = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false } as const;

  /* ---- the yard itself ---- */
  const yard = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      ...over,
      depthTest: false,
      depthWrite: false,
      uniforms: u,
      vertexShader: "varying vec2 v; void main() { v = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D uPhoto, uMask; uniform vec4 uView, uTruck;
        uniform float uColor, uSnow, uDusk, uSpring, uMulch, uBlade, uTime;
        varying vec2 v;
        ${NOISE}
        ${GROUND}
        vec4 pic(vec2 p) { return texture2D(uPhoto, vec2((p.x - ${wide ? "0.0" : "450.0"}) / ${wide ? "2400.0" : "1500.0"}, 1.0 - p.y / 1900.0)); }
        float pane(vec2 p, vec4 r) { vec2 q = smoothstep(r.xy - 1.5, r.xy + 1.5, p) * smoothstep(r.zw + 1.5, r.zw - 1.5, p); return q.x * q.y; }
        void main() {
          vec2 p = uView.xy + v * uView.zw;
          if (p.y < 0.0 || p.y > 1900.0) discard;
          vec4 c = pic(p);
          if (c.a < 0.01) discard;
          vec3 col = c.rgb;
          vec3 m = texture2D(uMask, vec2(p.x / 2400.0, 1.0 - p.y / 1900.0)).rgb;
          float lum = dot(col, vec3(0.3, 0.55, 0.15));
          vec2 g = p.y > 700.0 ? ground(p) : vec2(0.0, 60.0);
          float big = fbm(p / 150.0);
          float fine = fbm(p / 26.0 + 3.0);

          /* fall: each tree turns in its own time and its own colour */
          float turn = smoothstep(big * 0.7 - 0.12, big * 0.7 + 0.3, uColor * 1.05) * step(0.001, uColor);
          float kind = fbm(p / 210.0 + 11.0) * 1.25 - 0.1 + (fine - 0.5) * 0.35;
          vec3 pal = mix(vec3(0.98, 0.70, 0.16), vec3(0.93, 0.42, 0.08), smoothstep(0.34, 0.5, kind));
          pal = mix(pal, vec3(0.74, 0.17, 0.07), smoothstep(0.54, 0.68, kind));
          float green = smoothstep(690.0, 760.0, p.y) * step(p.x, 720.0) * 0.8;
          pal = mix(pal, vec3(0.52, 0.48, 0.16), smoothstep(0.62, 0.36, fbm(p / 330.0 + 21.0)) * 0.55);
          vec3 autumn = pal * (pow(lum, 0.8) * 1.45 + 0.045) + vec3(0.16, 0.12, 0.05) * smoothstep(0.45, 0.95, lum);
          autumn = mix(autumn, vec3(dot(autumn, vec3(0.3, 0.55, 0.15))), 0.14);
          col = mix(col, autumn, m.r * turn * (1.0 - green));
          col = mix(col, col * vec3(1.09, 1.0, 0.72), m.g * uColor * 0.55);
          col *= mix(vec3(1.0), vec3(1.06, 0.98, 0.86), uColor);

          /* spring: fresh leaves, and the shrubs in flower */
          vec3 fresh = vec3(0.64, 0.95, 0.30) * (lum * 1.55 + 0.02) + vec3(0.1, 0.12, 0.02) * smoothstep(0.4, 0.9, lum);
          col = mix(col, fresh, m.r * uSpring * 0.5);
          col = mix(col, col * vec3(0.90, 1.1, 0.82), m.g * uSpring * 0.5);
          float shrub = m.r * smoothstep(1.0, 0.86, length((p - vec2(850.0, 835.0)) / vec2(132.0, 92.0)));
          float hedge = m.r * step(900.0, p.y) * step(p.x, 540.0);
          float dots = smoothstep(0.50, 0.62, noise(p / 5.2) * 0.72 + noise(p / 17.0) * 0.3);
          float open = smoothstep(0.35, 1.0, uSpring);
          col = mix(col, vec3(1.0, 0.72, 0.84) * (0.62 + lum * 0.9), shrub * dots * open * 0.95);
          col = mix(col, vec3(0.80, 0.25, 0.62) * (0.6 + lum), hedge * smoothstep(0.54, 0.64, noise(p / 11.0) * 0.8 + noise(p / 30.0) * 0.25) * open * 0.9);

          /* the bed along the drive: an edge is cut, then mulch goes down toward you */
          float near = p.y > 860.0 ? 1.0 : 0.0;
          float side = edge(g.y) - g.x;
          float wideBed = 1.22 + 0.2 * sin(g.y * 1.25 + 0.6);
          float ends = smoothstep(6.1, 6.9, g.y) * smoothstep(13.6, 12.4, g.y);
          float wb = wideBed * sqrt(ends);
          float rough = (noise(g * 9.0) - 0.5) * 0.09;
          float bed = near * smoothstep(0.02, 0.07, side + rough * 0.4) * smoothstep(wb + 0.03, wb - 0.03, side + rough) * step(0.01, ends);
          float laid = smoothstep(0.0, 0.6, uMulch * 8.6 - (13.6 - g.y) - noise(g * 3.0) * 0.8);
          float chips = noise(g * vec2(62.0, 30.0)) * 0.6 + noise(g * vec2(23.0, 47.0)) * 0.5;
          vec3 mulch = mix(vec3(0.11, 0.06, 0.035), vec3(0.36, 0.21, 0.13), smoothstep(0.3, 0.85, chips));
          mulch *= 1.0 - 0.45 * smoothstep(0.1, 0.0, wb - side);
          col = mix(col, mulch, bed * laid);

          /* snow on the ground */
          float keep = uSnow;
          float patchy = near > 0.5 || p.y > 800.0 ? fbm(g * vec2(0.55, 0.4)) * 0.75 + noise(g * 4.0) * 0.25 : big;
          float lie = keep < 0.001 ? 0.0 : smoothstep(patchy - 0.16, patchy + 0.12, keep * 1.32 - 0.2);
          float roll = fbm(g * vec2(0.9, 0.6) + 4.0);
          float grain = noise(g * vec2(38.0, 26.0));
          vec3 snow = vec3(0.80, 0.86, 0.95) + (roll - 0.5) * 0.24 + (grain - 0.5) * 0.06 + (lum - 0.45) * 0.12;
          snow = mix(snow, vec3(0.86, 0.90, 0.97), smoothstep(14.0, 30.0, g.y));
          float paved = smoothstep(0.1, 0.75, m.b) * step(0.5, near);
          float along = dot(g, vec2(${WAY.x}, ${WAY.y}));
          float done = smoothstep(0.1, -0.1, along - uBlade + (noise(g * 5.0) - 0.5) * 0.3) * smoothstep(17.6, 16.4, g.y) * step(870.0, p.y) * step(1180.0, p.x);
          // What a plow leaves: scraped pavement, a thin film, and tyre marks.
          float across = dot(g, vec2(0.917, 0.4));
          float film = smoothstep(0.45, 0.8, noise(vec2(across * 7.0, along * 0.5)) * 0.65 + noise(g * 6.0) * 0.4) * 0.55;
          float tread = step(0.55, fract(along * 5.0 + sin(across * 20.0) * 0.1)) * smoothstep(0.16, 0.1, abs(abs(across - 8.1) - 0.85));
          film = max(film, tread * 0.35);
          vec3 wet = col * vec3(0.66, 0.72, 0.82);
          float ground = clamp(m.g + m.b * 1.6, 0.0, 1.0);
          vec3 under = mix(col, wet, paved * lie * done);
          float cover = lie * ground * mix(1.0, film, paved * done);
          // Banks thrown up on both sides of the cleared drive.
          float bank = smoothstep(-0.1, 0.12, side) * smoothstep(0.8, 0.3, side) * done * near * lie;
          snow += bank * (0.08 + (noise(g * 7.0) - 0.5) * 0.3 + (noise(g * 19.0) - 0.5) * 0.22);
          col = mix(under, snow, cover * 0.985);

          /* snow on branches, bushes and roofs sticks to whatever faces up */
          float above = dot(pic(p - vec2(0.0, 7.0)).rgb, vec3(0.333)) ;
          float top = smoothstep(-0.05, 0.16, lum - above * 0.8) * (0.35 + lum * 1.5);
          float bough = m.r * keep;
          vec3 bare = mix(vec3(lum), vec3(0.34, 0.30, 0.28), 0.35) * vec3(0.95, 0.97, 1.05) * 0.95;
          col = mix(col, bare, bough * 0.86);
          float load = smoothstep(0.30, 0.72, top + (fine - 0.5) * 0.7 + keep * 0.34 - 0.18 + hedge * 0.3) * bough;
          col = mix(col, vec3(0.84, 0.89, 0.97) * (0.72 + lum * 0.5), load * 0.9);
          float roof = smoothstep(0.30, 0.55, lum) * keep * (1.0 - clamp(m.r + ground, 0.0, 1.0)) * smoothstep(0.0, 1.0, c.a);
          col = mix(col, vec3(0.86, 0.90, 0.97), roof * 0.3);

          /* an early winter evening, with the lights on at the house */
          col = mix(col, vec3(dot(col, vec3(0.3, 0.55, 0.15))) * vec3(1.02, 1.0, 0.97), uDusk * 0.45);
          col *= mix(vec3(1.0), vec3(0.57, 0.655, 0.81), uDusk);
          float glow = pane(p, vec4(1178.0, 714.0, 1187.0, 734.0)) + pane(p, vec4(1181.0, 757.0, 1187.0, 782.0)) + pane(p, vec4(1118.0, 715.0, 1128.0, 727.0)) + pane(p, vec4(1800.0, 748.0, 1813.0, 768.0)) + pane(p, vec4(1837.0, 757.0, 1883.0, 785.0)) * 0.8;
          float halo = exp(-length((p - vec2(1183.0, 745.0)) / vec2(1.0, 1.3)) / 30.0) * 0.55 + exp(-length(p - vec2(1845.0, 768.0)) / 42.0) * 0.6;
          col += uDusk * (glow * vec3(1.0, 0.72, 0.30) + halo * vec3(0.75, 0.42, 0.14));

          /* headlights on the snow */
          vec2 d = g - uTruck.xy;
          float l = dot(d, uTruck.zw);
          float s = dot(d, vec2(uTruck.w, -uTruck.z));
          float beam = step(820.0, p.y) * smoothstep(2.6, 4.2, l) * exp(-(l - 3.0) * 0.26) * smoothstep(1.5 + l * 0.42, 0.2, abs(s));
          col += uDusk * beam * vec3(0.62, 0.54, 0.38) * (0.35 + dot(col, vec3(0.5)));
          float blink = 0.5 + 0.5 * sin(uTime * 7.0);
          col += uDusk * step(820.0, p.y) * exp(-dot(d, d) * 0.07) * blink * vec3(0.10, 0.065, 0.02) * step(uTruck.y, 24.0);
          // Dark ground right under the truck.
          col *= 1.0 - 0.6 * step(820.0, p.y) * smoothstep(1.25, 0.7, abs(s)) * smoothstep(3.1, 2.3, abs(l));

          gl_FragColor = vec4(col * c.a, c.a);
        }`,
    }),
  );
  yard.frustumCulled = false;
  yard.renderOrder = -5;
  scene.add(yard);

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const quad = (pos: number[], index: number[]) => {
    const q = new THREE.InstancedBufferGeometry();
    q.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
    q.setIndex(index);
    return q;
  };

  /* ---- leaves ---- */
  const many = light ? 3600 : 7200;
  const la = new Float32Array(many * 4);
  const lb = new Float32Array(many * 4);
  const shades = [[0.78, 0.36, 0.12], [0.86, 0.60, 0.2], [0.62, 0.18, 0.09], [0.56, 0.35, 0.17], [0.66, 0.42, 0.22], [0.72, 0.27, 0.1], [0.80, 0.49, 0.17]];
  for (let i = 0; i < many; i++) {
    const y = 905 + 1040 * rnd() ** 1.5;
    const z = EH / (y - EYE.y);
    const px = (wide ? -40 : 410) + (wide ? 2480 : 1580) * rnd();
    la.set([((px - EYE.x) * z) / EYE.f, z, rnd(), rnd()], i * 4);
    const s = shades[Math.floor(rnd() * shades.length)];
    const b = 0.78 + rnd() * 0.45;
    lb.set([s[0] * b, s[1] * b, s[2] * b, (wide ? 2400 - px : 1950 - px) / (wide ? 2400 : 1500)], i * 4);
  }
  const leafGeo = quad([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]);
  leafGeo.setAttribute("aAt", new THREE.InstancedBufferAttribute(la, 4));
  leafGeo.setAttribute("aTint", new THREE.InstancedBufferAttribute(lb, 4));
  leafGeo.instanceCount = many;
  const leaves = new THREE.Mesh(
    leafGeo,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms: u,
      vertexShader: `
        attribute vec4 aAt, aTint; uniform float uLeaves, uGust, uTime; uniform vec3 uPtr;
        varying vec2 vUv; varying vec3 vC; varying float vK;
        mat3 spin(float a, float b) { float c = cos(a), s = sin(a), d = cos(b), e = sin(b); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c) * mat3(1.0, 0.0, 0.0, 0.0, d, e, 0.0, -e, d); }
        void main() {
          float r = aAt.z, q = aAt.w, r2 = fract(r * 57.7), q2 = fract(q * 91.3);
          float a = (uLeaves - r * 0.87) / 0.13;
          float air = 1.0 - clamp(a, 0.0, 1.0);
          vec3 at = vec3(aAt.x, 0.02 + q * 0.05, -aAt.y);
          at.y += air * (3.4 + 3.0 * q);
          at.x += (sin(air * 9.0 + r * 40.0) * 0.55 + sin(uTime * 1.3 + r * 60.0) * 0.16) * min(1.0, air * 3.0) + air * 1.6;
          // The blower: a front that goes across from the drive to the left.
          float b = clamp((uGust * 1.75 - aTint.w * 0.95 - r2 * 0.14) / 0.6, 0.0, 1.0);
          float go = b * b * (3.0 - 2.0 * b) * 0.35 + b * b * 0.65;
          at.x -= go * (5.0 + aAt.y * 0.95) * (0.8 + 0.5 * q);
          at.z -= go * (1.2 + 2.0 * q2);
          at.y += (sin(b * 3.14) * (0.5 + 1.5 * q2) + sin(b * 15.0 + r * 30.0) * 0.14) * step(0.001, b);
          // A hand or a pointer stirs them.
          vec2 d = vec2(aAt.x, aAt.y) - uPtr.xy;
          float near = exp(-dot(d, d) * 1.5) * uPtr.z * (1.0 - air) * (1.0 - b);
          vec2 off = normalize(d + 0.001) * near * (0.9 + q);
          at.x += off.x; at.z -= off.y; at.y += near * (0.35 + 0.9 * q2);
          float loose = max(max(min(1.0, air * 4.0), min(1.0, b * 6.0)), min(1.0, near * 3.0));
          float tip = mix(1.35 + (q2 - 0.5) * 0.7, 1.35 + uTime * (1.0 + r2 * 2.0) + b * 14.0 + air * 9.0, loose);
          mat3 m = spin(r * 6.3 + loose * (uTime * 0.7 + b * 9.0), tip);
          float size = (0.066 + 0.05 * q2) * (1.0 + aAt.y * 0.03) * step(0.0, a) * step(b, 0.985);
          vec3 w = m * (vec3(position.xy, 0.0) * size);
          w.y = max(w.y, -at.y + 0.004);
          vec3 face = m * vec3(0.0, 0.0, 1.0);
          vUv = position.xy; vK = r2;
          vC = aTint.rgb * (0.74 + 0.42 * abs(face.y) + 0.12 * face.x);
          gl_Position = projectionMatrix * viewMatrix * vec4(at + w, 1.0);
        }`,
      fragmentShader: `
        varying vec2 vUv; varying vec3 vC; varying float vK;
        void main() {
          // Maple or oak, by the angle from the stalk.
          float t = atan(vUv.x, vUv.y + 0.12); float r = length(vUv + vec2(0.0, 0.12));
          float maple = 0.50 + 0.42 * pow(abs(cos(t * 2.5)), 1.4) - 0.14 * abs(sin(t * 7.5));
          float oak = (0.36 + 0.10 * cos(t * 9.0)) / max(0.42, abs(sin(t)) * 0.95 + 0.38);
          float shape = vK < 0.6 ? maple : oak;
          float stalk = step(abs(vUv.x), 0.05) * step(vUv.y, -0.3);
          if (r > shape && stalk < 0.5) discard;
          float vein = smoothstep(0.05, 0.0, abs(vUv.x)) * 0.22;
          gl_FragColor = vec4(vC * (1.0 - vein) * (0.82 + 0.26 * r), 1.0);
        }`,
    }),
  );
  leaves.frustumCulled = false;
  scene.add(leaves);

  /* ---- plants in the bed ---- */
  const plants: number[][] = [];
  for (let z = 13; z > 6.7; z -= 0.17) {
    const width = (1.22 + 0.2 * Math.sin(z * 1.25 + 0.6)) * Math.sqrt(Math.min(1, Math.max(0, (13.6 - z) / 1.2)) * Math.min(1, Math.max(0, (z - 6.1) / 0.8)));
    for (let k = 0; k < 3; k++) {
      const s = 0.2 + (k + rnd() * 0.8) * ((width - 0.3) / 3);
      if (s > width - 0.12) continue;
      const clump = Math.sin(z * 2.2 + k * 2.1);
      plants.push([edge(z) - s, z + rnd() * 0.12, clump > 0.25 ? 0 : clump > -0.45 ? 1 : 2, rnd()]);
    }
  }
  for (const z of [12.5, 10.9, 9.3, 7.7]) plants.push([edge(z) - 0.62, z, 3, rnd()]);
  plants.sort((a, b) => b[1] - a[1]);
  const plantGeo = quad([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]);
  plantGeo.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(plants.flat()), 4));
  plantGeo.instanceCount = plants.length;
  const garden = new THREE.Mesh(
    plantGeo,
    new THREE.ShaderMaterial({
      ...over,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: u,
      vertexShader: `
        attribute vec4 aAt; uniform float uGrow, uTime; uniform vec3 uPtr; varying vec2 v; varying vec2 vK;
        void main() {
          float t = clamp((uGrow * 1.5 - (13.0 - aAt.y) / 6.5 * 0.9 - aAt.w * 0.14) / 0.42, 0.0, 1.0);
          float up = t <= 0.0 ? 0.0 : 1.0 - pow(1.0 - t, 3.0) * cos(t * 6.5);
          float ball = step(2.5, aAt.z);
          vec2 size = mix(vec2(0.17, 0.46 + 0.14 * aAt.w), vec2(0.42, 0.66), ball);
          vec3 at = vec3(aAt.x, 0.0, -aAt.y);
          vec2 q = vec2(position.x * size.x * mix(up, 1.0, 0.35), position.y * size.y * up);
          vec2 d = aAt.xy - uPtr.xy;
          float lean = sin(uTime * 1.5 + aAt.x * 2.0 + aAt.y) * 0.025 + sign(d.x) * exp(-dot(d, d) * 2.0) * uPtr.z * 0.22;
          at.x += q.x + lean * position.y * position.y * (1.0 - ball);
          at.y += q.y;
          v = position.xy; vK = vec2(aAt.z, aAt.w);
          gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
          if (up <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `
        varying vec2 v; varying vec2 vK;
        ${NOISE}
        void main() {
          vec3 col = vec3(0.0); float a = 0.0; float y = v.y;
          if (vK.x > 2.5) {
            // A clipped boxwood.
            vec2 q = vec2(v.x, (y - 0.5) * 2.0) * (1.0 + (noise(v * 13.0 + vK.y * 9.0) - 0.5) * 0.1);
            float r = length(q);
            a = smoothstep(1.0, 0.94, r);
            float n = noise(v * vec2(26.0, 20.0) + vK.y * 30.0) * 0.6 + noise(v * 55.0) * 0.4;
            float lit = clamp(0.42 + q.y * 0.42 + q.x * 0.16, 0.0, 1.0);
            col = mix(vec3(0.05, 0.12, 0.03), vec3(0.42, 0.62, 0.18), lit * (0.35 + n * 0.9));
          } else {
            for (int i = 0; i < 5; i++) {
              float f = float(i); float dx = (f - 2.0) * 0.36 + (vK.y - 0.5) * 0.3; float h = 0.5 + 0.28 * fract(vK.y * 7.0 + f * 0.37);
              float x = dx * pow(clamp(y / h, 0.0, 1.0), 1.6);
              float w = max(0.085 * (1.0 - y / h), 0.001);
              float in1 = smoothstep(w, w * 0.5, abs(v.x - x)) * step(y, h);
              col = mix(col, mix(vec3(0.10, 0.25, 0.06), vec3(0.34, 0.56, 0.16), y / h + 0.1 * f), in1); a = max(a, in1);
            }
            if (vK.x < 0.5) {
              // Salvia: purple spikes.
              for (int i = 0; i < 3; i++) {
                float f = float(i); float x = (f - 1.0) * 0.46 * y + (vK.y - 0.5) * 0.2; float h = 0.84 + 0.16 * fract(vK.y * 5.0 + f * 0.43);
                float w = 0.15 * smoothstep(0.34, 0.5, y) * smoothstep(h + 0.01, h - 0.3, y) * (0.72 + 0.28 * sin(y * 74.0 + f)) + 0.001;
                float s1 = smoothstep(w, w * 0.7, abs(v.x - x)) * step(y, h) * step(0.36, y);
                col = mix(col, mix(vec3(0.27, 0.13, 0.55), vec3(0.62, 0.42, 0.92), 0.5 + (v.x - x) * 4.0), s1); a = max(a, s1);
              }
            } else {
              // Daffodils and white tulips.
              for (int i = 0; i < 2; i++) {
                float f = float(i); vec2 c = vec2((f - 0.5) * 0.9, 0.78 + 0.12 * fract(vK.y * 3.0 + f * 0.6));
                float st = smoothstep(0.05, 0.025, abs(v.x - c.x * pow(y / c.y, 1.4))) * step(y, c.y);
                col = mix(col, vec3(0.28, 0.48, 0.14), st); a = max(a, st);
                vec2 q = (v - c) * vec2(1.0, 2.9);
                if (vK.x < 1.5) {
                  float r = length(q); float t = atan(q.y, q.x);
                  float pet = smoothstep(0.03, 0.0, r - (0.26 + 0.15 * abs(cos(t * 3.0 + vK.y * 3.0))));
                  col = mix(col, vec3(1.0, 0.86, 0.22) * (0.8 + 0.5 * r), pet); a = max(a, pet);
                  float cup = smoothstep(0.17, 0.13, r); col = mix(col, vec3(0.97, 0.56, 0.08), cup);
                } else {
                  float cup = smoothstep(0.03, 0.0, length(q * vec2(1.35, 0.95)) - 0.34) * step(q.y, 0.24 + 0.1 * abs(cos(q.x * 14.0)));
                  col = mix(col, mix(vec3(0.82, 0.84, 0.78), vec3(1.0, 1.0, 0.97), 0.5 + q.y), cup); a = max(a, cup);
                }
              }
            }
          }
          if (a < 0.02) discard;
          col *= 0.62 + 0.42 * smoothstep(0.0, 0.7, y);
          gl_FragColor = vec4(col * a, a);
        }`,
    }),
  );
  garden.frustumCulled = false;
  garden.renderOrder = 2;
  scene.add(garden);

  /* ---- the truck ---- */
  const truck = buildTruck();
  const place = new THREE.Group();
  place.add(truck.group);
  scene.add(place);
  const sky = new THREE.HemisphereLight(0xc3d2ec, 0xa9b6cc, 2.6);
  const key = new THREE.DirectionalLight(0xdfe7ff, 2.2);
  key.position.set(-3, 6, 3);
  scene.add(sky, key);
  const road = new THREE.CatmullRomCurve3([[-17, 18.4], [-9, 18.3], [-3, 18.2], [0.6, 17.9], [2.6, 16.8], [3.5, 15.2], [4.4, 13.2], [5.3, 11.3], [6.2, 9.5], [7.3, 7.5], [8.9, 5.2], [10.6, 3.2]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const roadLength = road.getLength();
  const glowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    uniforms: { uHot: { value: 0 }, uTint: { value: new THREE.Color(1, 0.93, 0.76) } },
    vertexShader: "varying vec2 v; void main() { v = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy; gl_Position = projectionMatrix * c; }",
    fragmentShader: "varying vec2 v; uniform float uHot; uniform vec3 uTint; void main() { float r = length(v); float g = exp(-r * 5.5) + exp(-r * 22.0) * 1.6; g *= smoothstep(1.0, 0.6, r); gl_FragColor = vec4(uTint * g * uHot, g * uHot * 0.4); }",
  });
  const flares = truck.lamps.map(([x, y, z]) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), glowMat);
    f.position.set(x, y, z);
    f.renderOrder = 6;
    f.frustumCulled = false;
    truck.group.add(f);
    return f;
  });
  const amberMat = glowMat.clone();
  amberMat.uniforms.uTint.value = new THREE.Color(1, 0.52, 0.08);
  const beacon = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), amberMat);
  beacon.position.set(0, 2, 0.1);
  beacon.renderOrder = 6;
  beacon.frustumCulled = false;
  truck.group.add(beacon);

  /* ---- snow rolling off the end of the blade ---- */
  const lumps = light ? 1500 : 3200;
  const sa = new Float32Array(lumps * 4);
  for (let i = 0; i < lumps; i++) sa.set([i / lumps, rnd(), rnd(), rnd()], i * 4);
  const lumpGeo = quad([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], [0, 1, 2, 2, 1, 3]);
  const from = new Float32Array(lumps * 4);
  for (let i = 0; i < lumps; i++) {
    const t = sa[i * 4];
    const p = road.getPointAt(t);
    const d = road.getTangentAt(t);
    const s = sa[i * 4 + 1] < 0.72 ? 1 : -1;
    if (p.x < 1.5) { from.set([0, -50, 0, 0], i * 4); continue; }
    // Landing along the edge of the drive on that side.
    const z = p.z + d.z * (s > 0 ? 3.2 : 3.6);
    const x = edge(z) + (s > 0 ? 0.1 : 1.6 + (16.5 - z) * 0.36);
    if (z > 16) { from.set([0, -50, 0, 0], i * 4); continue; }
    from.set([x, z, -0.92 * s, -0.4 * s], i * 4);
  }
  lumpGeo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(sa, 4));
  lumpGeo.setAttribute("aFrom", new THREE.InstancedBufferAttribute(from, 4));
  lumpGeo.instanceCount = lumps;
  const roll = new THREE.Mesh(
    lumpGeo,
    new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: { ...u, uAlong: { value: 0 } },
      vertexShader: `
        attribute vec4 aSeed, aFrom; uniform float uAlong, uDusk, uSnow; varying vec2 v; varying float vL;
        void main() {
          float age = (uAlong - aSeed.x) * ${roadLength.toFixed(1)};
          float t = clamp(age / 1.3, 0.0, 1.0);
          float far = (0.62 * aSeed.z * aSeed.z + 0.08 * aSeed.w) * t;
          float size = (0.022 + 0.085 * pow(aSeed.w, 5.0));
          vec3 at = vec3(aFrom.x + aFrom.z * far, size * 0.6 + 0.1 * (1.0 - t) + (0.55 * aSeed.w + 0.2) * 4.0 * t * (1.0 - t) * 0.6, -(aFrom.y + aFrom.w * far));
          v = position.xy; vL = 0.88 + 0.16 * aSeed.z;
          vec4 c = viewMatrix * vec4(at, 1.0); c.xy += position.xy * size;
          gl_Position = projectionMatrix * c;
          if (age < 0.0 || uSnow < 0.5 || size < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: "varying vec2 v; varying float vL; uniform float uDusk; void main() { float q = atan(v.y, v.x); float r = length(v) * (1.14 + 0.14 * sin(q * 3.0 + vL * 90.0) + 0.1 * sin(q * 5.0 + vL * 200.0)); if (r > 1.0) discard; gl_FragColor = vec4(mix(vec3(1.0), vec3(0.60, 0.68, 0.83), uDusk) * mix(vec3(0.72, 0.79, 0.92), vec3(1.0), 0.5 + v.y * 0.4 - v.x * 0.15) * vL, 1.0); }",
    }),
  );
  roll.frustumCulled = false;
  scene.add(roll);

  /* ---- snow in the air ---- */
  const flakes = light ? 900 : 2200;
  const fa = new Float32Array(flakes * 3);
  for (let i = 0; i < flakes; i++) fa.set([rnd(), rnd(), rnd()], i * 3);
  const airGeo = new THREE.BufferGeometry();
  airGeo.setAttribute("position", new THREE.BufferAttribute(fa, 3));
  const air = new THREE.Points(
    airGeo,
    new THREE.ShaderMaterial({
      ...over,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { ...u, uDpr: { value: 1 }, uTop: { value: 0 } },
      vertexShader: `
        uniform float uTime, uFlakes, uDpr, uTop; varying float vA;
        void main() {
          float k = 0.25 + 0.75 * position.z * position.z;
          float y = fract(position.y - uTime * (0.045 + 0.10 * k) - uTop * (0.25 + k * 0.5));
          float x = fract(position.x + uTime * 0.018 * k + sin(uTime * (0.5 + position.z) + position.y * 30.0) * 0.012 + (1.0 - y) * 0.06);
          gl_Position = vec4(x * 2.1 - 1.05, y * 2.1 - 1.05, 0.0, 1.0);
          gl_PointSize = (1.6 + 6.5 * k * k) * uDpr;
          vA = smoothstep(position.x * 0.8, position.x * 0.8 + 0.2, uFlakes) * (0.45 + 0.5 * k);
        }`,
      fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.35, r) * vA; gl_FragColor = vec4(vec3(0.97, 0.985, 1.0) * a, a); }",
    }),
  );
  air.frustumCulled = false;
  air.renderOrder = 9;
  scene.add(air);

  let w = 1;
  let h = 1;
  const start = performance.now();
  const at = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const ptr = { x: 0, z: 10, to: 0, tx: 0, tz: 10 };

  return {
    size: (cw: number, ch: number, dpr: number) => {
      w = cw;
      h = ch;
      gl.setPixelRatio(dpr);
      gl.setSize(cw, ch, false);
      air.material.uniforms.uDpr.value = dpr;
    },
    /** Where a finger or the pointer is, in screen pixels of the picture. */
    touch: (x: number, y: number) => {
      const v = u.uView.value;
      const px = v.x + (x / w) * v.z;
      const py = v.y + (y / h) * v.w;
      if (py < 850) return;
      const z = EH / (py - EYE.y);
      ptr.tx = ((px - EYE.x) * z) / EYE.f;
      ptr.tz = z;
      if (ptr.to < 0.05) { ptr.x = ptr.tx; ptr.z = ptr.tz; }
      ptr.to = 1;
    },
    draw: (m: Moment, view: View) => {
      const x0 = -view.left / view.scale + (wide ? 0 : 450);
      const y0 = -view.top / view.scale;
      const pw = w / view.scale;
      const ph = h / view.scale;
      u.uView.value.set(x0, y0, pw, ph);
      const n = 0.5;
      const k = n / EYE.f;
      cam.projectionMatrix.makePerspective((x0 - EYE.x) * k, (x0 + pw - EYE.x) * k, (EYE.y - y0) * k, (EYE.y - y0 - ph) * k, n, 70);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const time = (performance.now() - start) / 1000;
      u.uTime.value = time;
      u.uColor.value = m.color;
      u.uSnow.value = m.snow;
      u.uDusk.value = m.dusk;
      u.uSpring.value = m.spring;
      u.uMulch.value = m.mulch;
      u.uGrow.value = m.grow;
      u.uLeaves.value = m.leaves;
      u.uGust.value = m.gust;
      u.uFlakes.value = m.flakes;
      air.material.uniforms.uTop.value = -view.top / h;
      ptr.x += (ptr.tx - ptr.x) * 0.2;
      ptr.z += (ptr.tz - ptr.z) * 0.2;
      ptr.to *= 0.965;
      u.uPtr.value.set(ptr.x, ptr.z, ptr.to);

      leaves.visible = m.leaves > 0 && m.gust < 1;
      garden.visible = m.grow > 0;
      air.visible = m.flakes > 0;
      roll.visible = m.truck > 0;
      place.visible = m.truck > 0 && m.truck < 1;
      // Quick along the road, slow down the drive.
      const way = m.truck < 0.28 ? (m.truck / 0.28) * 0.47 : 0.47 + ((m.truck - 0.28) / 0.72) * 0.53;
      const t = Math.min(0.9999, Math.max(0.0001, way));
      road.getPointAt(t, at);
      road.getTangentAt(t, dir);
      const bx = at.x + dir.x * 3.4;
      const bz = at.z + dir.z * 3.4;
      u.uBlade.value = m.truck > 0 && bx > 1.4 ? bx * WAY.x + bz * WAY.y : m.truck >= 1 ? 100 : -100;
      roll.material.uniforms.uAlong.value = way;
      if (place.visible) {
        place.position.set(at.x, 0, -at.z);
        place.rotation.y = -Math.atan2(dir.x, dir.z);
        for (const q of truck.wheels) q.rotation.x = -(t * roadLength) / 0.4;
        truck.heap.scale.setScalar(Math.min(1, Math.max(0.05, (bx - 1) * 0.35)));
        truck.heap.scale.x = 1;
        u.uTruck.value.set(at.x, at.z, dir.x, dir.z);
        // Lights are brightest when they point at you.
        const hot = Math.max(0, -dir.z) ** 1.5;
        glowMat.uniforms.uHot.value = (0.12 + hot * 1.05) * (0.25 + 0.75 * m.dusk);
        const blink = Math.max(0, Math.sin(time * 7));
        amberMat.uniforms.uHot.value = blink * 0.9 * (0.3 + 0.7 * m.dusk);
        truck.beacon.color.setRGB(1, 0.35 + blink * 0.35, 0.02 + blink * 0.2);
        sky.intensity = 2.6 - m.dusk * 1.1;
        key.intensity = 2.2 - m.dusk * 1.1;
      } else u.uTruck.value.set(0, 50, 0, 1);
      gl.render(scene, cam);
    },
    dispose: () => {
      scene.traverse((o) => {
        const q = o as THREE.Mesh;
        q.geometry?.dispose();
        if (q.material) for (const y of [q.material].flat()) y.dispose();
      });
      flares.length = 0;
      u.uPhoto.value.dispose();
      u.uMask.value.dispose();
      gl.dispose();
    },
  };
}
export type Year = Awaited<ReturnType<typeof yearScene>>;
