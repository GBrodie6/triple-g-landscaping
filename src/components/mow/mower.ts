import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * An orange and black zero-turn like the one Owen drives, in metres. It faces
 * -z, and its origin is on the ground under the middle of the cutting deck.
 */
export function buildMower() {
  const std = (color: number, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const orange = std(0xe2560a, 0.38, 0.1);
  const black = std(0x0a0b0c, 0.42, 0.1);
  const plastic = std(0x101113, 0.62);
  const rubber = std(0x0b0b0a, 0.92);
  const steel = std(0xb9bec4, 0.32, 0.85);
  const tan = std(0xa8693a, 0.7);

  const all = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = all) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    to.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
  const tube = (pts: number[][], r: number, tension = 0.5) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))), false, "catmullrom", tension), 28, r, 10);
  /** A flat outline (x, z) pulled up into a plate with softened edges. */
  const plate = (pts: number[][], h: number, bevel = 0.012) => {
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    return g;
  };
  /** A side outline (z, y) pulled across to a width. */
  const side = (pts: number[][], w: number, bevel = 0.03) => {
    const s = new THREE.Shape();
    const v = pts.map(([z, y]) => new THREE.Vector2(-z, y));
    s.moveTo(v[0].x, v[0].y);
    s.splineThru([...v.slice(1), v[0]]);
    const g = new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 40 });
    g.translate(0, 0, -(w - bevel * 2) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  };

  /* ---- cutting deck: three domes, a low skirt, the chute on the right ---- */
  const skirt: number[][] = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * (Math.PI / 2); skirt.push([-0.42 + Math.cos(a) * 0.23, -0.12 + Math.sin(a) * 0.23]); }
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); skirt.push([0.42 + Math.cos(a) * 0.23, -0.12 + Math.sin(a) * 0.23]); }
  skirt.push([0.65, 0.2], [0.4, 0.34], [-0.4, 0.34], [-0.65, 0.16]);
  add(plate(skirt, 0.12), orange, 0, 0.085, 0);
  for (const x of [-0.4, 0, 0.4]) {
    add(new THREE.CylinderGeometry(0.1, 0.115, 0.035, 28), black, x, 0.235, x ? 0.02 : -0.12);
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 14), steel, x, 0.27, x ? 0.02 : -0.12);
  }
  for (const x of [-0.4, 0.4]) add(box(0.27, 0.075, 0.25, 0.03), black, x, 0.285, 0.05);
  const chute = add(plate([[0, -0.2], [0.26, -0.14], [0.26, 0.16], [0, 0.22]], 0.02), plastic, 0.64, 0.17, 0.02);
  chute.rotation.z = -0.28;
  for (const x of [-0.13, 0.13]) add(new THREE.CapsuleGeometry(0.045, 0.09, 6, 14).rotateZ(Math.PI / 2), rubber, x, 0.08, -0.43);

  /* ---- frame, front bar, foot plate ---- */
  for (const x of [-0.33, 0.33]) add(box(0.06, 0.075, 1.75, 0.012), black, x, 0.39, 0.1);
  add(box(1.12, 0.08, 0.075, 0.012), black, 0, 0.41, -0.72);
  for (const x of [-0.41, 0.41]) { const a = add(box(0.045, 0.06, 0.42, 0.01), orange, x, 0.42, -0.36); a.rotation.y = x > 0 ? 0.1 : -0.1; }
  const foot = add(box(0.6, 0.03, 0.42, 0.012), plastic, 0, 0.44, -0.46);
  foot.rotation.x = 0.1;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) add(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 8), black, -0.2 + c * 0.05, 0.458 - (r - 1.5) * 0.0055, -0.46 + (r - 1.5) * 0.055, all);
  const lip = add(box(0.6, 0.1, 0.03, 0.012), plastic, 0, 0.48, -0.665);
  lip.rotation.x = -0.6;

  /* ---- seat box with the name, pods over the drive wheels ---- */
  add(box(0.64, 0.21, 0.5, 0.02), black, 0, 0.51, 0.08);
  add(box(0.5, 0.025, 0.4, 0.01), orange, 0, 0.63, 0.12);
  const pod = [[-0.2, 0.47], [-0.17, 0.41], [0.02, 0.42], [0.24, 0.56], [0.52, 0.61], [0.86, 0.6], [0.98, 0.5], [1.02, 0.57], [0.95, 0.72], [0.66, 0.755], [0.36, 0.73], [0.1, 0.63]];
  for (const x of [-0.445, 0.445]) add(side(pod, 0.24), plastic, x, 0, 0);
  add(new THREE.CylinderGeometry(0.052, 0.056, 0.05, 20), black, 0.45, 0.785, 0.62);
  add(box(0.13, 0.02, 0.2, 0.008), black, -0.45, 0.765, 0.5);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), std(0xd8261c, 0.5), -0.45, 0.785, 0.44);

  /* ---- seat ---- */
  const seat = new THREE.Group();
  seat.position.set(0, 0.7, 0.16);
  all.add(seat);
  add(box(0.5, 0.12, 0.5, 0.06), black, 0, 0, 0, seat);
  add(box(0.3, 0.05, 0.42, 0.024), tan, 0, 0.052, -0.03, seat);
  const back = new THREE.Group();
  back.position.set(0, 0.04, 0.23);
  back.rotation.x = 0.2;
  seat.add(back);
  add(box(0.48, 0.44, 0.11, 0.054), black, 0, 0.23, 0, back);
  add(box(0.27, 0.36, 0.05, 0.024), tan, 0, 0.24, -0.045, back);
  for (const x of [-0.2, 0.2]) add(box(0.1, 0.36, 0.1, 0.045), black, x, 0.22, -0.05, back);

  /* ---- engine ---- */
  add(box(0.46, 0.2, 0.46, 0.04), black, 0, 0.5, 0.78);
  add(new THREE.CylinderGeometry(0.17, 0.2, 0.17, 32), plastic, 0, 0.68, 0.74);
  const fan = add(new THREE.CylinderGeometry(0.145, 0.15, 0.03, 32), black, 0, 0.78, 0.74);
  for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.03 + i * 0.033, 0.0035, 6, 36).rotateX(Math.PI / 2), steel, 0, 0.018, 0, fan);
  const hood = add(box(0.3, 0.15, 0.26, 0.05), plastic, 0, 0.63, 0.97);
  hood.rotation.x = 0.28;
  for (const x of [-0.2, 0.2]) {
    const head = add(box(0.13, 0.13, 0.17, 0.02), steel, x, 0.52, 0.99);
    head.rotation.set(0.2, x * 2, 0);
    for (let i = 0; i < 4; i++) add(box(0.15, 0.007, 0.19, 0.003), steel, 0, -0.045 + i * 0.03, 0, head);
  }
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 20).rotateZ(Math.PI / 2), std(0x8d9094, 0.45, 0.8), 0, 0.41, 1.08);
  add(tube([[0.12, 0.4, 1.08], [0.2, 0.39, 1.13], [0.22, 0.37, 1.2]], 0.02), steel);

  /* ---- rear guard, with his name on it ---- */
  const guard = add(box(0.62, 0.17, 0.025, 0.01), black, 0, 0.38, 1.2);
  for (const x of [-0.35, 0.35]) { const g = add(box(0.18, 0.17, 0.02, 0.008), black, x * 1.05, 0.38, 1.13); g.rotation.y = x > 0 ? 0.85 : -0.85; }
  const name = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const g = c.getContext("2d")!;
    g.fillStyle = "#ff7a1f";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 ${c.height * 0.86}px ${getComputedStyle(document.body).fontFamily}`;
    g.fillText("TRIPLE G", 256, c.height * 0.54, 500);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }));
  };
  const rear = name(0.46, 0.11);
  rear.position.set(0, 0, 0.0145);
  guard.add(rear);
  const front = name(0.34, 0.085);
  front.position.set(0, 0.53, -0.1725);
  front.rotation.y = Math.PI;
  all.add(front);

  /* ---- steering levers: orange below, black grips bent in over the lap ---- */
  const levers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const l = new THREE.Group();
    l.position.set(s * 0.33, 0.6, -0.06);
    all.add(l);
    add(tube([[0, 0, 0], [s * 0.03, 0.12, -0.03], [s * 0.07, 0.25, -0.07]], 0.017), orange, 0, 0, 0, l);
    add(tube([[s * 0.07, 0.25, -0.07], [s * 0.085, 0.37, -0.1], [s * 0.06, 0.45, -0.125], [-s * 0.05, 0.5, -0.15], [-s * 0.13, 0.52, -0.165]], 0.019), black, 0, 0, 0, l);
    levers.push(l);
  }

  /* ---- wheels ---- */
  const wheel = (r: number, w: number, hub: number, lugs: number) => {
    const g = new THREE.Group();
    const e = Math.min(w * 0.42, r * 0.3);
    const prof = [[hub, -w * 0.4], [r - e, -w / 2], [r - e * 0.32, -w * 0.45], [r, -w * 0.27], [r, w * 0.27], [r - e * 0.32, w * 0.45], [r - e, w / 2], [hub, w * 0.4]];
    add(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 40).rotateZ(Math.PI / 2), rubber, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(hub, hub, w * 0.6, 28).rotateZ(Math.PI / 2), orange, 0, 0, 0, g);
    for (const s of [-1, 1]) {
      add(new THREE.TorusGeometry(hub * 0.97, hub * 0.09, 10, 32).rotateY(Math.PI / 2), orange, s * w * 0.39, 0, 0, g);
      add(new THREE.CylinderGeometry(hub * 0.34, hub * 0.4, w * 0.12, 16).rotateZ(Math.PI / 2), steel, s * w * 0.33, 0, 0, g);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(new THREE.CylinderGeometry(hub * 0.09, hub * 0.09, 0.02, 8).rotateZ(Math.PI / 2), black, s * w * 0.305, Math.cos(a) * hub * 0.65, Math.sin(a) * hub * 0.65, g); }
    }
    if (lugs) {
      const lug = new THREE.InstancedMesh(box(w * 0.2, 0.012, 0.03, 0.004), rubber, lugs * 4);
      const o = new THREE.Object3D();
      for (let i = 0; i < lugs * 4; i++) {
        const row = i % 4;
        const a = ((Math.floor(i / 4) + (row % 2) * 0.5) / lugs) * Math.PI * 2;
        o.position.set((row - 1.5) * w * 0.2, Math.cos(a) * (r + 0.002), Math.sin(a) * (r + 0.002));
        o.rotation.set(a, 0, 0);
        o.updateMatrix();
        lug.setMatrixAt(i, o.matrix);
      }
      lug.castShadow = true;
      g.add(lug);
    }
    return g;
  };
  const drive = [-0.52, 0.52].map((x) => { const w = wheel(0.27, 0.25, 0.13, 26); w.position.set(x, 0.27, 0.62); all.add(w); return w; });
  const casters = [-0.52, 0.52].map((x) => {
    const c = new THREE.Group();
    c.position.set(x, 0, -0.72);
    all.add(c);
    add(new THREE.CylinderGeometry(0.042, 0.042, 0.13, 18), black, 0, 0.42, 0, c);
    add(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 18), steel, 0, 0.495, 0, c);
    add(box(0.17, 0.022, 0.09, 0.008), black, 0, 0.335, 0.02, c);
    for (const s of [-1, 1]) { const f = add(box(0.016, 0.24, 0.055, 0.006), black, s * 0.083, 0.225, 0.055, c); f.rotation.x = -0.36; }
    const w = wheel(0.14, 0.13, 0.06, 0);
    w.position.set(0, 0.14, 0.095);
    c.add(w);
    return { c, w };
  });

  /* ---- the driver ---- */
  const man = new THREE.Group();
  man.position.set(0, 0.78, 0.2);
  all.add(man);
  const shirt = std(0x1f4a1c, 0.95);
  const jeans = std(0x26344b, 0.95);
  const skin = std(0xc98d68, 0.7);
  const glove = std(0x2b2724, 0.9);
  const boots = std(0x6b4526, 0.85);
  const cap = std(0x122a10, 0.9);
  const limb = (a: number[], b: number[], r0: number, r1: number, mat: THREE.Material) => {
    const p = new THREE.Vector3(...(a as [number, number, number]));
    const q = new THREE.Vector3(...(b as [number, number, number]));
    const m = add(new THREE.CylinderGeometry(r1, r0, p.distanceTo(q), 18), mat, 0, 0, 0, man);
    m.position.copy(p).lerp(q, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize());
    add(new THREE.SphereGeometry(r0, 18, 14), mat, ...(a as [number, number, number]), man);
    add(new THREE.SphereGeometry(r1, 18, 14), mat, ...(b as [number, number, number]), man);
  };
  const torso = new THREE.LatheGeometry([[0, -0.03], [0.15, 0], [0.155, 0.1], [0.165, 0.24], [0.185, 0.36], [0.17, 0.44], [0.1, 0.5], [0.055, 0.53], [0, 0.535]].map(([x, y]) => new THREE.Vector2(x, y)), 32);
  const body = add(torso, shirt, 0, 0, 0, man);
  body.scale.z = 0.68;
  body.rotation.x = 0.1;
  for (const s of [-1, 1]) {
    limb([s * 0.09, 0.03, -0.03], [s * 0.14, 0.04, -0.42], 0.088, 0.066, jeans);
    limb([s * 0.14, 0.04, -0.42], [s * 0.13, -0.27, -0.58], 0.064, 0.05, jeans);
    const b = add(box(0.1, 0.085, 0.25, 0.035), boots, s * 0.13, -0.3, -0.64, man);
    b.rotation.x = 0.1;
    limb([s * 0.168, 0.405, 0.03], [s * 0.255, 0.2, -0.08], 0.064, 0.05, shirt);
    limb([s * 0.26, 0.2, -0.08], [s * 0.262, 0.3, -0.37], 0.04, 0.03, skin);
    add(new THREE.SphereGeometry(0.043, 16, 12), glove, s * 0.268, 0.315, -0.4, man).scale.set(0.85, 0.95, 1.15);
    add(new THREE.CylinderGeometry(0.036, 0.034, 0.06, 16).rotateX(Math.PI / 2), glove, s * 0.266, 0.308, -0.36, man);
    add(new THREE.TorusGeometry(0.05, 0.007, 8, 20), shirt, s * 0.257, 0.205, -0.075, man).rotation.set(0.5, 0, 0);
  }
  const head = new THREE.Group();
  head.position.set(0, 0.66, 0.02);
  man.add(head);
  add(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 18), skin, 0, -0.11, 0.015, head);
  add(new THREE.SphereGeometry(0.1, 28, 22), skin, 0, 0, 0, head).scale.set(0.92, 1.16, 1);
  add(new THREE.SphereGeometry(0.105, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), cap, 0, 0.03, 0.003, head).scale.set(0.97, 0.98, 1.04);
  const brim = add(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 28, 1, false, Math.PI / 2, Math.PI), cap, 0, 0.038, -0.075, head);
  brim.scale.z = 1.1;
  brim.rotation.x = 0.12;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.04, 0.045, 0.035, 20).rotateZ(Math.PI / 2), orange, s * 0.1, -0.005, 0.01, head);
  add(new THREE.SphereGeometry(0.02, 14, 12), skin, 0, -0.018, -0.1, head).scale.set(0.8, 1.2, 1);
  // Jaw, so the head is not a plain egg.
  add(new THREE.SphereGeometry(0.07, 22, 16), skin, 0, -0.052, -0.022, head).scale.set(0.95, 0.92, 1);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.02, 12, 10), skin, s * 0.092, -0.012, 0.012, head).scale.set(0.5, 1.2, 0.8);
  // Sunglasses.
  add(new THREE.CylinderGeometry(0.099, 0.099, 0.034, 28, 1, true, Math.PI * 0.68, Math.PI * 0.64), std(0x101113, 0.15, 0.3), 0, 0.006, -0.004, head);
  add(new THREE.TorusGeometry(0.112, 0.008, 8, 28, Math.PI), black, 0, 0.012, 0.01, head);

  /** far: metres driven. turn: how hard it is turning, -1 (left) to 1. */
  const pose = (far: number, turn: number) => {
    drive[0].rotation.x = -far / 0.27 + turn * 0.6;
    drive[1].rotation.x = -far / 0.27 - turn * 0.6;
    for (const { c, w } of casters) { c.rotation.y = -turn * 0.95; w.rotation.x = -far / 0.14; }
    levers[0].rotation.x = -0.14 - turn * 0.16;
    levers[1].rotation.x = -0.14 + turn * 0.16;
    head.rotation.y = -turn * 0.5;
    man.rotation.z = turn * 0.05;
    const hum = Math.sin(far * 23);
    // It rocks over the ground and leans out of a turn.
    all.position.y = hum * 0.0022 + Math.sin(far * 2.7) * 0.004;
    all.rotation.x = Math.sin(far * 1.9 + 0.6) * 0.007;
    all.rotation.z = Math.sin(far * 2.3) * 0.007 - turn * 0.012;
    fan.rotation.y = far * 9;
  };
  pose(0, 0);
  return { group: all, pose };
}
