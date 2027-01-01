"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Year } from "./mow/year";
import { moments, type YardSeason } from "./mow/moments";
import { clamp, ease, isWide, part, watchWide } from "./mow/scroll";

/**
 * The hero outside mowing season: Owen's yard as it looks this time of year, and
 * the job he does then, run by the scroll. The page as served shows a still of
 * the first moment, which stays with reduced motion or where 3D is not available.
 */
export default function SeasonHero({ season }: { season: YardSeason }) {
  const holder = useRef<HTMLDivElement>(null);
  const wide = useSyncExternalStore(watchWide, isWide, () => null);

  useEffect(() => {
    if (wide === null) return;
    const box = holder.current!;
    const root = box.closest<HTMLElement>(".mow")!;
    const view = root.querySelector<HTMLElement>(".mow-scene")!;
    const pin = root.querySelector<HTMLElement>(".mow-pin")!;
    const photo = view.querySelector("img")!;
    photo.decode().catch(() => {}).then(() => { photo.style.background = "none"; });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const span = wide ? 2400 : 1500;
    const phone = window.innerWidth < 1000;
    let live = true;
    let raf = 0;
    let shown = -1;
    let year: Year | null = null;
    let sharp = Math.min(phone ? 1.6 : 1.4, window.devicePixelRatio || 1);
    let slow = 0;
    let then = 0;
    let m = { from: 0, run: 1, w: 1, pw: 1, ph: 1 };

    const measure = () => {
      const from = parseFloat(getComputedStyle(view).getPropertyValue("--from")) * 0.01 * pin.clientHeight;
      m = { from, run: Math.max(1, root.offsetHeight - pin.clientHeight), w: view.offsetWidth, pw: pin.clientWidth, ph: pin.clientHeight };
      year?.size(m.pw, m.ph, sharp);
    };
    const draw = () => {
      // The view tips down from the sky to the yard as the work starts.
      const tilt = ease(part(shown, 0, 0.17));
      // On narrow screens it also moves in on the drive, where the plowing and planting are.
      const close = !wide && season !== "fall";
      const w = m.w * (close ? 1 + tilt * 0.42 : 1);
      // On a computer it stops while the trees and the house are still in view, so
      // the truck and the whole drive fit instead of only the snow nearest you.
      const end = close ? -400 * (w / span) : Math.max(m.ph - (w * 1900) / span, wide ? (-500 * w) / span : -Infinity);
      const top = m.from + (end - m.from) * tilt;
      const left = (m.pw - w) / 2 - (close ? tilt * Math.max(0, (w - m.pw) / 2) : 0);
      root.style.setProperty("--tilt", tilt.toFixed(3));
      const back = part(shown, 0.93, 0.985);
      root.style.setProperty("--dock", Math.max(1 - tilt * 2.4, back).toFixed(3));
      root.toggleAttribute("data-away", tilt > 0.45 && back === 0);
      year?.draw(moments[season](shown), { left, top, scale: w / span });
    };
    const tick = () => {
      raf = 0;
      if (!live) return;
      const at = root.getBoundingClientRect();
      const to = clamp(-at.top / m.run);
      shown = shown < 0 || Math.abs(to - shown) < 0.0003 ? to : shown + (to - shown) * 0.18;
      draw();
      // Snow keeps falling and leaves keep stirring, but only while they are on screen.
      const on = year !== null && at.bottom > 0 && !document.hidden;
      if (on) {
        // Fewer pixels where the phone or computer cannot keep up.
        const t = performance.now();
        if (then && t - then < 200) slow = Math.max(0, slow + (t - then > 26 ? 1 : -0.5));
        then = t;
        if (slow > 24 && sharp > 0.7) {
          sharp *= 0.78;
          slow = 0;
          year!.size(m.pw, m.ph, sharp);
        }
      } else then = 0;
      if (on || shown !== to) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const again = () => {
      measure();
      ask();
    };
    const stir = (e: PointerEvent) => {
      const r = pin.getBoundingClientRect();
      year?.touch(e.clientX - r.left, e.clientY - r.top);
    };
    const stop = () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", again);
      document.removeEventListener("visibilitychange", ask);
      pin.removeEventListener("pointermove", stir);
      year?.dispose();
      box.replaceChildren();
    };
    root.setAttribute("data-live", "");
    measure();
    tick();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", again);
    document.addEventListener("visibilitychange", ask);
    pin.addEventListener("pointermove", stir, { passive: true });

    const canvas = box.appendChild(document.createElement("canvas"));
    const src = `/images/hero/lawn-cut${wide ? "-wide" : ""}.webp`;
    import("./mow/year")
      .then((k) => k.yearScene(canvas, `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`, wide, phone))
      .then((made) => {
        if (!live) return made.dispose();
        year = made;
        measure();
        draw();
        canvas.setAttribute("data-on", "");
        ask();
      })
      .catch(() => {
        // No 3D here: leave the still picture as it is.
        stop();
        root.removeAttribute("data-live");
        root.removeAttribute("data-away");
        root.setAttribute("data-flat", "");
      });
    return stop;
  }, [wide, season]);

  return <div ref={holder} className="yr" aria-hidden="true" />;
}
