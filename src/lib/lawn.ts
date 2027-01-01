import { site } from "./site";

/**
 * Finding a lot and its grass. Everything runs in the visitor's browser: the
 * address goes to Connecticut's public parcel map, and the aerial photo comes
 * from CT ECO at UConn. We never see or keep either. Owners' names are on the
 * parcel map too, and are never asked for.
 */
const PARCELS = "https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Connecticut_CAMA_and_Parcel_Layer_2025/FeatureServer/0/query";
const PHOTOS = [
  "https://cteco.uconn.edu/ctraster/rest/services/images/NAIP_2023/ImageServer/exportImage",
  "https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer/exportImage",
];

export type Lot = { id: number; street: string; town: string; acres: number | null };
type Point = [number, number];
export type Plan = {
  photo: ImageBitmap;
  /** The edge of the lot, in the pixels of a SIZE by SIZE picture. */
  rings: Point[][];
  /** Metres on the ground across one of those pixels. */
  grain: number;
};
/** One byte a pixel: 1 inside the lot, 3 where there is grass. */
export type Ground = Uint8Array;
export const SIZE = 640;
export const SQFT = 10.7639;

const ENDINGS = new Set("ST STREET RD ROAD LN LANE DR DRIVE AVE AV AVENUE CT COURT CIR CIRCLE PL PLACE TER TERR TERRACE WAY HWY HIGHWAY BLVD TPKE TURNPIKE TRL TRAIL PT POINT EXT SQ PKWY HTS HEIGHTS RUN PATH".split(" "));
const tidy = (v: string) => v.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, gap, c) => gap + c.toUpperCase());

async function ask<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]) });
  if (!res.ok) throw new Error(String(res.status));
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}

/** Lots whose address starts like what was typed. Needs a number and two letters. */
export async function findLots(typed: string, signal: AbortSignal): Promise<Lot[]> {
  let text = typed.toUpperCase().replace(/[^A-Z0-9 ,-]/g, "");
  let town: string | undefined;
  for (const t of site.serviceArea) {
    const at = text.search(new RegExp(`[ ,]+${t.toUpperCase()}\\b(?=[ ,]*(CT\\b|CONNECTICUT\\b|\\d{5}|$))`));
    if (at > 0) { town = t; text = text.slice(0, at); break; }
  }
  const [, number, rest] = /^\s*(\d+[A-Z]?)\s+([A-Z][A-Z -]+)/.exec(text.split(",")[0]) ?? [];
  if (!number || rest.trim().length < 2) return [];
  const words = rest.trim().split(/\s+/);
  if (words.length > 1 && ENDINGS.has(words.at(-1)!)) words.pop();
  const towns = (town ? [town] : site.serviceArea).map((t) => `'${t}'`).join(",");
  const q = new URLSearchParams({
    f: "json", returnGeometry: "false", resultRecordCount: "40", outFields: "OBJECTID,Location_1,Town_Name,Land_Acres",
    where: `Town_Name IN (${towns}) AND UPPER(Location_1) LIKE '${number} ${words.join(" ")}%'`,
  });
  type Row = { attributes: { OBJECTID: number; Location_1: string; Town_Name: string; Land_Acres: number | null } };
  const { features = [] } = await ask<{ features?: Row[] }>(`${PARCELS}?${q}`, signal);
  const order = (t: string) => (site.serviceArea as readonly string[]).indexOf(t);
  const seen = new Set<string>();
  return features
    .map(({ attributes: a }) => ({ id: a.OBJECTID, street: tidy(a.Location_1.trim().replace(/\s+/g, " ")), town: a.Town_Name, acres: a.Land_Acres && a.Land_Acres > 0 ? a.Land_Acres : null }))
    .filter((l) => { const k = `${l.street} ${l.town}`; return !seen.has(k) && !!seen.add(k); })
    .sort((a, b) => order(a.town) - order(b.town) || a.street.localeCompare(b.street))
    .slice(0, 6);
}

/** The lot's edge, and the aerial photo of the square around it. */
export async function getPlan(lot: Lot, signal: AbortSignal): Promise<Plan> {
  const q = new URLSearchParams({ f: "json", objectIds: String(lot.id), outFields: "OBJECTID", outSR: "3857", returnGeometry: "true" });
  const { features } = await ask<{ features: { geometry: { rings: Point[][] } }[] }>(`${PARCELS}?${q}`, signal);
  const shape = features[0].geometry.rings;
  const xs = shape.flat().map((p) => p[0]);
  const ys = shape.flat().map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const half = Math.max(x1 - x0, y1 - y0) * 0.58;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const box = `bbox=${[cx - half, cy - half, cx + half, cy + half].join(",")}&bboxSR=3857&imageSR=3857&size=1000,1000&format=jpg&f=image`;
  let photo: ImageBitmap | null = null;
  for (const from of [PHOTOS[0], PHOTOS[0], PHOTOS[1]]) {
    try {
      const res = await fetch(`${from}?${box}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(from === PHOTOS[1] ? 35000 : 14000)]) });
      const blob = await res.blob();
      if (!res.ok || !blob.type.startsWith("image/")) continue;
      photo = await createImageBitmap(blob);
      break;
    } catch (e) {
      if (signal.aborted) throw e;
    }
  }
  if (!photo) throw new Error("no photo");
  const scale = SIZE / (half * 2);
  // Web maps stretch the ground more the further north it is.
  const lat = Math.atan(Math.sinh(cy / 6378137));
  return {
    photo,
    rings: shape.map((r) => r.map(([x, y]): Point => [(x - cx + half) * scale, (cy + half - y) * scale])),
    grain: Math.cos(lat) / scale,
  };
}

/** The mean around every pixel, in a square `r` pixels each way. */
function blur(src: Float32Array, r: number): Float32Array {
  const n = SIZE;
  const sum = new Float64Array((n + 1) * (n + 1));
  for (let y = 0; y < n; y++) {
    let row = 0;
    for (let x = 0; x < n; x++) {
      row += src[y * n + x];
      sum[(y + 1) * (n + 1) + x + 1] = sum[y * (n + 1) + x + 1] + row;
    }
  }
  const out = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    const a = Math.max(0, y - r);
    const b = Math.min(n, y + r + 1);
    for (let x = 0; x < n; x++) {
      const c = Math.max(0, x - r);
      const d = Math.min(n, x + r + 1);
      out[y * n + x] = (sum[b * (n + 1) + d] - sum[a * (n + 1) + d] - sum[b * (n + 1) + c] + sum[a * (n + 1) + c]) / ((b - a) * (d - c));
    }
  }
  return out;
}

/**
 * Where the grass is. Mown lawn is fairly bright, warmer than a roof or a drive,
 * and smooth; trees are as green but rough and dark. Patches smaller than a
 * parking space are dropped. People can fix the rest with the brush.
 */
export function findGrass(plan: Plan): Ground {
  const n = SIZE;
  const cv = new OffscreenCanvas(n, n);
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  const inside = new Uint8Array(n * n);
  g.beginPath();
  for (const r of plan.rings) { r.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  g.fill("evenodd");
  const lot = g.getImageData(0, 0, n, n).data;
  for (let i = 0; i < inside.length; i++) inside[i] = lot[i * 4 + 3] > 127 ? 1 : 0;
  g.clearRect(0, 0, n, n);
  g.drawImage(plan.photo, 0, 0, n, n);
  const px = g.getImageData(0, 0, n, n).data;

  const light = new Float32Array(n * n);
  const warm = new Float32Array(n * n);
  const square = new Float32Array(n * n);
  for (let i = 0; i < light.length; i++) {
    const [R, G, B] = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
    const l = (R + G + B) / 3;
    light[i] = l;
    square[i] = l * l;
    warm[i] = ((R + G) / 2 - B) / Math.max(1, l);
  }
  const k = Math.max(3, Math.round(1.8 / plan.grain)) >> 1;
  const mean = blur(light, k);
  const mean2 = blur(square, k);
  const heat = blur(warm, k);
  const yes = new Float32Array(n * n);
  for (let i = 0; i < yes.length; i++) {
    const rough = Math.sqrt(Math.max(0, mean2[i] - mean[i] * mean[i]));
    yes[i] = heat[i] > 0.11 && mean[i] > 103 && mean[i] < 192 && rough < 16 ? 1 : 0;
  }
  const most = blur(yes, k);
  for (let i = 0; i < yes.length; i++) yes[i] = most[i] > 0.5 ? 1 : 0;
  const wide = blur(blur(yes, k), k);
  const out = new Uint8Array(n * n);
  for (let i = 0; i < out.length; i++) out[i] = inside[i] && wide[i] > 0.42 && warm[i] > 0.07 && mean[i] > 90 ? 3 : inside[i];

  // Small patches go, and so do pinholes. Next to a big lawn, bright gaps between
  // trees are small too, so what counts as small grows with the biggest patch.
  const least = 28 / plan.grain ** 2;
  const seen = new Uint8Array(n * n);
  const stack: number[] = [];
  const lawns: number[][] = [];
  for (let s = 0; s < out.length; s++) {
    if (seen[s] || !inside[s]) continue;
    const kind = out[s];
    const patch: number[] = [];
    seen[s] = 1;
    stack.push(s);
    while (stack.length) {
      const i = stack.pop()!;
      patch.push(i);
      const x = i % n;
      for (const j of [x > 0 ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n]) {
        if (j >= 0 && j < out.length && !seen[j] && out[j] === kind) { seen[j] = 1; stack.push(j); }
      }
    }
    if (kind === 3) lawns.push(patch);
    else if (patch.length < least / 5) for (const i of patch) out[i] = 3;
  }
  const big = Math.max(0, ...lawns.map((l) => l.length));
  for (const l of lawns) if (l.length < Math.max(least, big * 0.05)) for (const i of l) out[i] = 1;
  return out;
}

export const sqftOf = (ground: Ground, grain: number): number => {
  let n = 0;
  for (const v of ground) if (v === 3) n++;
  return n * grain * grain * SQFT;
};
/** Rounded the way a person would say it. */
export const say = (sqft: number): string => {
  const step = sqft < 2000 ? 50 : sqft < 20000 ? 100 : 500;
  return (Math.round(sqft / step) * step).toLocaleString("en-US");
};
