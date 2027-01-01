import { SIZE, type Ground } from "@/lib/lawn";

type Row = { y: number; h: number; x0: number; x1: number; way: 1 | -1; from: number; length: number; cut: number };
export type MowMap = { band: number; rows: Row[]; length: number; cut: number; stripes: OffscreenCanvas };

/** The finished stripes, and the route that mows them: back and forth, row by row. */
export function mowMap(ground: Ground, grain: number): MowMap {
  const n = SIZE;
  // A pass is 1.5 metres wide, or wider on a big lot so the job stays short to watch.
  const band = Math.max(1.5 / grain, n / 22);
  const stripes = new OffscreenCanvas(n, n);
  const g = stripes.getContext("2d")!;
  const img = g.createImageData(n, n);
  const rows: Row[] = [];
  let from = 0;
  let cut = 0;
  for (let k = 0, y0 = 0; y0 < n; k++, y0 = Math.round(k * band)) {
    const y1 = Math.min(n, Math.round((k + 1) * band));
    let x0 = n;
    let x1 = -1;
    let here = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (ground[i] !== 3) continue;
        here++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        const edge = ground[i - 1] !== 3 || ground[i + 1] !== 3 || ground[i - n] !== 3 || ground[i + n] !== 3;
        const c = edge ? [236, 255, 200, 255] : k % 2 ? [186, 232, 120, 168] : [112, 178, 58, 168];
        img.data.set(c, i * 4);
      }
    }
    if (!here) continue;
    const length = x1 - x0 + band;
    rows.push({ y: y0, h: y1 - y0, x0, x1, way: rows.length % 2 ? -1 : 1, from, length, cut });
    from += length;
    cut += here;
  }
  g.putImageData(img, 0, 0);
  return { band, rows, length: from, cut, stripes };
}

/** Draws the job `t` of the way through, from 0 to 1. Says where the mower is. */
export function paint(cv: CanvasRenderingContext2D, map: MowMap, t: number): { x: number; y: number; way: number; done: number } {
  const n = SIZE;
  cv.clearRect(0, 0, n, n);
  if (t >= 1 || !map.rows.length) {
    cv.drawImage(map.stripes, 0, 0);
    return { x: 0, y: 0, way: 1, done: 1 };
  }
  const gone = t * map.length;
  const row = map.rows.findLast((r) => r.from <= gone) ?? map.rows[0];
  if (row.y > 0) cv.drawImage(map.stripes, 0, 0, n, row.y, 0, 0, n, row.y);
  const far = Math.min(1, (gone - row.from) / row.length);
  const x = row.way > 0 ? row.x0 + far * (row.x1 - row.x0) : row.x1 - far * (row.x1 - row.x0);
  const [a, b] = row.way > 0 ? [row.x0, x] : [x, row.x1];
  if (b - a >= 1) cv.drawImage(map.stripes, a, row.y, b - a, row.h, a, row.y, b - a, row.h);
  const next = map.rows[map.rows.indexOf(row) + 1];
  return { x, y: row.y + row.h / 2, way: row.way, done: (row.cut + ((next?.cut ?? map.cut) - row.cut) * far) / map.cut };
}
