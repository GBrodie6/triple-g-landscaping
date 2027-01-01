import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** A plain black pickup with a yellow plow, in metres. It faces -z and stands on the ground under the middle of its cab. */
export function buildTruck() {
  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const paint = std(0x343d49, 0.34, 0.1);
  const trim = std(0x0d0f12, 0.7);
  const glass = std(0x0c1219, 0.15, 0);
  const rubber = std(0x08080a, 0.95);
  const rim = std(0x8f969d, 0.4, 0.6);
  const yellow = std(0xf2b100, 0.45);
  const white = std(0xe9f1fb, 0.95);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xfff4d8 });
  const amber = new THREE.MeshBasicMaterial({ color: 0xff9a1f });
  const red = new THREE.MeshBasicMaterial({ color: 0xc4130c });

  const all = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = all) => {
    const q = new THREE.Mesh(g, m);
    q.position.set(x, y, z);
    to.add(q);
    return q;
  };
  const box = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  /** A side outline of [z, y] points pulled across to a width. */
  const side = (pts: number[][], w: number, bevel: number) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y))), { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    g.translate(0, 0, -(w - bevel * 2) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  };

  // Body, hood and bed in one outline, then the cab with its glass.
  add(side([[-2.55, 0.52], [-2.6, 0.98], [-2.42, 1.12], [-1.05, 1.2], [1.05, 1.2], [1.1, 1.22], [2.72, 1.22], [2.76, 0.56]], 1.96, 0.05), paint);
  add(side([[-1.12, 1.18], [-0.42, 1.78], [-0.2, 1.84], [0.86, 1.84], [1.04, 1.18]], 1.72, 0.06), paint);
  const front = add(box(1.5, 0.72, 0.02, 0.01), glass, 0, 1.52, -0.84);
  front.rotation.x = 0.86;
  for (const s of [-1, 1]) {
    add(side([[-0.78, 1.24], [-0.36, 1.68], [0.22, 1.74], [0.24, 1.24]], 0.03, 0.004), glass, s * 0.86, 0, 0);
    add(side([[0.32, 1.24], [0.32, 1.74], [0.8, 1.74], [0.92, 1.24]], 0.03, 0.004), glass, s * 0.86, 0, 0);
    add(box(0.1, 0.17, 0.2, 0.04), trim, s * 1.08, 1.3, -0.72);
    add(box(0.05, 0.1, 3.1, 0.02), trim, s * 0.95, 0.44, 0.1);
  }
  add(box(1.5, 0.3, 1.5, 0.04), trim, 0, 1.12, 1.88);
  add(box(1.5, 0.3, 0.05, 0.02), trim, 0, 0.9, -2.63);
  for (let i = 0; i < 3; i++) add(box(1.36, 0.025, 0.03, 0.01), rim, 0, 0.82 + i * 0.08, -2.66);
  add(box(1.98, 0.2, 0.16, 0.05), trim, 0, 0.56, -2.62);
  add(box(1.9, 0.18, 0.14, 0.05), trim, 0, 0.56, 2.78);
  for (const s of [-1, 1]) {
    add(box(0.3, 0.2, 0.06, 0.03), lamp, s * 0.78, 0.93, -2.62);
    add(box(0.14, 0.3, 0.05, 0.02), red, s * 0.88, 1.0, 2.76);
  }
  const wheels: THREE.Group[] = [];
  for (const s of [-1, 1]) for (const z of [-1.72, 1.72]) {
    add(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 28, 1, false, 0, Math.PI * 2).rotateZ(Math.PI / 2), trim, s * 0.94, 0.47, z);
    const w = new THREE.Group();
    w.position.set(s * 0.92, 0.4, z);
    add(new THREE.CylinderGeometry(0.4, 0.4, 0.27, 28).rotateZ(Math.PI / 2), rubber, 0, 0, 0, w);
    add(new THREE.CylinderGeometry(0.22, 0.22, 0.29, 20).rotateZ(Math.PI / 2), rim, 0, 0, 0, w);
    for (let i = 0; i < 5; i++) { const b = add(box(0.3, 0.07, 0.34, 0.02), trim, 0, 0, 0, w); b.rotation.x = (i / 5) * Math.PI; }
    all.add(w);
    wheels.push(w);
  }

  // Beacon bar on the roof.
  add(box(0.62, 0.05, 0.2, 0.02), trim, 0, 1.92, 0.1);
  const beacon = add(box(0.5, 0.1, 0.16, 0.045), amber, 0, 1.99, 0.1);

  // Plow: curved blade, ribs, frame, and its own pair of lights.
  const plow = new THREE.Group();
  plow.position.set(0, 0, -3.35);
  plow.rotation.y = -0.16;
  all.add(plow);
  // The blade curves away at the middle, so snow rolls up and over.
  const arc: number[][] = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; arc.push([0.13 * Math.sin(t * Math.PI) - 0.1 * t, 0.05 + t * 0.86]); }
  add(side([...arc, ...arc.map(([z, y]) => [z + 0.045, y]).reverse()], 2.75, 0.008), yellow, 0, 0, 0, plow);
  add(box(2.78, 0.12, 0.05, 0.015), trim, 0, 0.08, -0.01, plow);
  for (let i = -3; i <= 3; i++) add(box(0.05, 0.7, 0.09, 0.015), yellow, i * 0.42, 0.46, 0.15, plow);
  add(box(2.77, 0.07, 0.1, 0.025), yellow, 0, 0.9, -0.08, plow);
  add(box(2.2, 0.03, 0.02, 0.008), trim, 0, 0.62, -0.02, plow);
  for (const s of [-1, 1]) {
    const arm = add(box(0.1, 0.12, 1.1, 0.03), trim, s * 0.38, 0.38, -2.95);
    arm.rotation.y = s * 0.24;
    add(box(0.06, 0.62, 0.06, 0.02), trim, s * 0.56, 0.95, -2.78);
    add(box(0.24, 0.16, 0.14, 0.04), trim, s * 0.62, 1.28, -2.8);
    add(box(0.19, 0.12, 0.03, 0.015), lamp, s * 0.62, 1.28, -2.88);
  }
  // The snow it pushes along.
  const heap = new THREE.Group();
  heap.position.set(0, 0, -3.72);
  heap.rotation.y = -0.16;
  all.add(heap);
  const ridge = new THREE.SphereGeometry(1, 90, 36);
  const v = ridge.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const [x, y, z] = [v.getX(i), v.getY(i), v.getZ(i)];
    const n = Math.sin(x * 17 + z * 5) * 0.06 + Math.sin(x * 41 + y * 23) * 0.05 + Math.sin(z * 31 + x * 29 + y * 37) * 0.045 + Math.sin(x * 83 + z * 71) * 0.03;
    const square = 1 / Math.max(0.72, Math.abs(x));
    v.setXYZ(i, x * 1.42 * Math.min(1.12, square), Math.max(-0.05, y) * (0.5 + n) , z * (0.36 + n) * Math.min(1.15, square));
  }
  ridge.computeVertexNormals();
  add(ridge, white, 0, 0, 0.1, heap);

  // Snow still sitting on the truck.
  const cap = (w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0) => { add(box(w, h, d, h / 2), white, x, y, z).rotation.x = tilt; };
  cap(1.5, 0.09, 0.78, 0, 1.85, 0.48);
  cap(1.6, 0.07, 0.95, 0, 1.18, -1.72, -0.04);
  cap(1.4, 0.16, 1.4, 0, 1.24, 1.88);
  for (const s of [-1, 1]) cap(0.11, 0.05, 1.6, s * 0.92, 1.25, 1.9);

  return { group: all, wheels, beacon: beacon.material as THREE.MeshBasicMaterial, heap, lamps: [[-0.78, 0.93, -2.72], [0.78, 0.93, -2.72], [-0.62, 1.28, -2.94], [0.62, 1.28, -2.94]] };
}
