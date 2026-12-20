"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Band between the hero and the services list. Uncut grass sits underneath,
 * a striped cut lawn sits on top, and as the band scrolls through the
 * viewport a clip edge sweeps left to right, like one mowing pass. Under
 * reduced motion the cut lawn simply shows, with no scrub and no sway.
 */

/** Same viewBox for every blade layer, sliced to cover the band. */
const VB_W = 1440;
const VB_H = 240;

/** Small deterministic PRNG, so the server and client draw the same grass. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** One tapered, slightly curved blade as a closed path. */
function blade(x: number, h: number, w: number, lean: number) {
  const base = VB_H + 2;
  const tipX = x + lean;
  const tipY = base - h;
  const midY = base - h * 0.55;
  return (
    `M${r1(x - w / 2)} ${base}` +
    `Q${r1(x - w / 4 + lean * 0.45)} ${r1(midY)} ${r1(tipX)} ${r1(tipY)}` +
    `Q${r1(x + w / 4 + lean * 0.45)} ${r1(midY)} ${r1(x + w / 2)} ${base}Z`
  );
}

type Layer = {
  /** Every blade, merged into a few paths so the DOM stays small. */
  main: string;
  tips: string;
  /** Extra blades dropped on phones. */
  extra: string;
};

function makeLayer(
  seed: number,
  count: number,
  minH: number,
  maxH: number,
  extraEvery: number,
): Layer {
  const rand = rng(seed);
  let main = "";
  let tips = "";
  let extra = "";
  const step = VB_W / count;
  for (let i = 0; i < count; i++) {
    const x = i * step + rand() * step;
    const h = minH + rand() * (maxH - minH);
    const w = 5 + rand() * 6;
    const lean = (rand() - 0.5) * 34;
    const d = blade(x, h, w, lean);
    if (extraEvery && i % extraEvery === 0) extra += d;
    else if (rand() < 0.22) tips += d;
    else main += d;
  }
  return { main, tips, extra };
}

const layers = {
  back: makeLayer(11, 190, 150, 240, 2),
  mid: makeLayer(23, 150, 110, 200, 3),
  front: makeLayer(37, 110, 60, 140, 0),
};

/** Perspective mowing stripes: each band a little narrower toward the top. */
const stripes = (() => {
  const rows: { y: number; h: number }[] = [];
  const ratio = 0.74;
  const n = 7;
  const total = (1 - ratio ** n) / (1 - ratio);
  let y = 100;
  for (let i = 0; i < n; i++) {
    const h = (100 * ratio ** i) / total;
    y -= h;
    rows.push({ y: r1(y), h: r1(h + 0.2) });
  }
  return rows;
})();

function BladeLayer({
  layer,
  fill,
  tipFill,
  className,
}: {
  layer: Layer;
  fill: string;
  tipFill: string;
  className: string;
}) {
  return (
    <div className={`grass-layer ${className}`}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
        focusable="false"
      >
        <path d={layer.main} fill={fill} />
        <path d={layer.tips} fill={tipFill} />
        {layer.extra && (
          <path d={layer.extra} fill={fill} className="grass-extra" />
        )}
      </svg>
    </div>
  );
}

export default function GrassDivider() {
  const root = useRef<HTMLDivElement>(null);
  const cut = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const scrollTrigger = {
          trigger: root.current,
          start: "top 95%",
          end: "bottom 35%",
          scrub: 0.4,
          invalidateOnRefresh: true,
        };
        gsap.fromTo(
          cut.current,
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger },
        );
        gsap.fromTo(
          edge.current,
          { x: 0, xPercent: -100 },
          { x: 0, xPercent: 0, ease: "none", scrollTrigger: { ...scrollTrigger } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // The idle sway only runs while the band is on screen.
  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-onscreen", entry.isIntersecting);
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={root}
      className="grass-band relative isolate h-[clamp(160px,16vw,240px)] overflow-hidden bg-moss-deep"
      aria-hidden="true"
    >
      {/* Uncut grass, back to front. */}
      <BladeLayer
        layer={layers.back}
        fill="var(--color-moss-dark)"
        tipFill="var(--color-moss)"
        className="grass-sway-a"
      />
      <BladeLayer
        layer={layers.mid}
        fill="var(--color-moss)"
        tipFill="color-mix(in oklab, var(--color-moss) 78%, var(--color-sage))"
        className="grass-sway-b"
      />
      <BladeLayer
        layer={layers.front}
        fill="color-mix(in oklab, var(--color-moss) 85%, var(--color-sage))"
        tipFill="color-mix(in oklab, var(--color-moss) 65%, var(--color-sage))"
        className="grass-sway-c"
      />

      {/* Cut lawn, revealed by the clip edge. */}
      <div ref={cut} className="grass-cut absolute inset-0">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          focusable="false"
        >
          {stripes.map((row, i) => (
            <rect
              key={i}
              x="0"
              y={row.y}
              width="100"
              height={row.h}
              fill={
                i % 2 === 0
                  ? "color-mix(in oklab, var(--color-sage) 72%, var(--color-moss))"
                  : "color-mix(in oklab, var(--color-sage) 42%, var(--color-moss))"
              }
            />
          ))}
        </svg>
        <div className="grass-stubble absolute inset-0" />
      </div>

      {/* Leading edge of the pass: a soft shadow on the uncut side. */}
      <div ref={edge} className="grass-edge pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 right-0 w-10 translate-x-full bg-gradient-to-r from-night/45 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-px bg-[color:var(--accent)] opacity-40" />
      </div>

      {/* Distance falls off into the dark hero above. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-night to-transparent" />
    </div>
  );
}
