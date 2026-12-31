"use client";

import { useEffect, useRef } from "react";

/** The photo is 1500 by 1900. Every number below is in its pixels. */
const PHOTO = { w: 1500, h: 1900 };
/** Where the mowing stripes would meet, far past the road. */
const FAR = { x: 727, y: 612 };
const LAWN_TOP = 900;
/** Passes of the mower: middle and width of each lane at the bottom edge. */
const WIDE = [[1290, 720], [590, 720], [-110, 720], [-1000, 1100]] as const;
const TALL = [[1130, 640], [500, 640], [-400, 1200]] as const;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
/** Perspective scale at a height in the photo: 1 at the bottom edge. */
const near = (y: number) => (y - FAR.y) / (PHOTO.h - FAR.y);

/**
 * The scroll-driven part of the hero. Owen's mower drives up his own lawn
 * photo, one lane at a time, and the stripes appear behind it. The page as
 * served already shows the finished lawn, so nothing is missing without
 * scripts or with reduced motion.
 */
export default function MowHero() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const root = cv.closest<HTMLElement>(".mow")!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const pin = root.querySelector<HTMLElement>(".mow-pin")!;
    const scene = root.querySelector<HTMLElement>(".mow-scene")!;
    const load = (src: string) => {
      const i = new Image();
      i.src = src;
      return i;
    };
    const uncut = load("/images/hero/lawn-uncut.webp");
    const mower = load("/images/hero/mower.webp");
    let m = { k: 1, from: 0, to: 0, run: 1, lanes: WIDE as readonly (readonly [number, number])[] };
    let shown = -1;
    let raf = 0;
    let live = true;

    const measure = () => {
      const w = scene.offsetWidth;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const k = (w * dpr) / PHOTO.w;
      cv.width = Math.round(PHOTO.w * k);
      cv.height = Math.round((PHOTO.h - LAWN_TOP) * k);
      const from = parseFloat(getComputedStyle(scene).getPropertyValue("--from")) * 0.01 * pin.clientHeight;
      m = { k, from, to: pin.clientHeight - (w * PHOTO.h) / PHOTO.w, run: root.offsetHeight - pin.clientHeight, lanes: w > pin.clientWidth * 1.2 ? TALL : WIDE };
    };

    const draw = (p: number) => {
      // The view tips down from the sky to the grass, then the mowing starts.
      const tilt = ease(part(p, 0, 0.3));
      scene.style.transform = `translate3d(-50%, ${(m.from + (m.to - m.from) * tilt).toFixed(1)}px, 0)`;
      root.style.setProperty("--tilt", tilt.toFixed(3));
      root.toggleAttribute("data-away", tilt > 0.45);

      g.setTransform(m.k, 0, 0, m.k, 0, -LAWN_TOP * m.k);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, PHOTO.w, PHOTO.h);
      const all = part(p, 0.2, 0.93) * m.lanes.length;
      if (all >= m.lanes.length) return;
      g.drawImage(uncut, 0, LAWN_TOP, PHOTO.w, PHOTO.h - LAWN_TOP);
      // Long grass sits darker than a fresh cut.
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(24, 38, 4, 0.3)";
      g.fillRect(0, LAWN_TOP, PHOTO.w, PHOTO.h - LAWN_TOP);

      const now = Math.floor(all);
      let at = PHOTO.h * 2;
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i <= now; i++) {
        const [x, w] = m.lanes[i];
        let y = LAWN_TOP - 20;
        if (i === now) {
          // Even speed over the ground, so it seems to slow down far away.
          const far = 0.74 + (4.6 - 0.74) * (all - now);
          y = FAR.y + (PHOTO.h - FAR.y) / far;
          at = y;
        }
        const n = near(y);
        const b = near(PHOTO.h + 40);
        const edge = (q: number, s: number) => FAR.x + (x + (s * w) / 2 - FAR.x) * q;
        g.beginPath();
        g.moveTo(edge(n, -1), y);
        g.lineTo(edge(n, 1), y);
        g.lineTo(edge(b, 1), PHOTO.h + 40);
        g.lineTo(edge(b, -1), PHOTO.h + 40);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";

      const [x, w] = m.lanes[now];
      const n = near(at);
      const mw = Math.min(w, 760) * n * 1.02;
      const mh = (mw * mower.naturalHeight) / mower.naturalWidth;
      const cx = FAR.x + (x - FAR.x) * n;
      // Engine shake, driven by the distance covered.
      const shake = Math.sin(at * 1.7) * 2.2 * n;
      g.fillStyle = "rgba(12, 20, 6, 0.5)";
      g.filter = `blur(${(14 * n * m.k).toFixed(1)}px)`;
      g.beginPath();
      g.ellipse(cx + mw * 0.05, at + mh * 0.2, mw * 0.52, mh * 0.2, 0, 0, Math.PI * 2);
      g.fill();
      g.filter = "none";
      g.save();
      g.translate(cx + shake, at + mh * 0.32);
      g.rotate((shake / 900) * 0.8);
      g.drawImage(mower, -mw / 2, -mh, mw, mh);
      g.restore();
    };

    const tick = () => {
      raf = 0;
      if (!live) return;
      const to = clamp(-root.getBoundingClientRect().top / m.run);
      shown = shown < 0 || Math.abs(to - shown) < 0.0004 ? to : shown + (to - shown) * 0.16;
      draw(shown);
      if (shown !== to) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const again = () => {
      measure();
      ask();
    };
    Promise.all([uncut.decode(), mower.decode()])
      .then(() => {
        if (!live) return;
        root.setAttribute("data-live", "");
        measure();
        shown = -1;
        tick();
        window.addEventListener("scroll", ask, { passive: true });
        window.addEventListener("resize", again);
      })
      .catch(() => {});
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", again);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" />;
}
