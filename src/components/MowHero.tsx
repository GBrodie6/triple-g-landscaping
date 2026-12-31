"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
/** The most the mower may drive in one frame, in metres, so it never jumps. */
const FASTEST = 1.05;
/** Screens wider than they are tall get the photo with more yard on both sides. */
const WIDE = "(min-aspect-ratio: 1/1)";
const watch = (tell: () => void) => {
  const q = window.matchMedia(WIDE);
  q.addEventListener("change", tell);
  return () => q.removeEventListener("change", tell);
};

/**
 * The hero as a time lapse. As you scroll, a mower drives every pass of Owen's
 * lawn, turns and all, while the sun moves across. The drawing code loads after
 * the page does. The page as served shows the finished lawn, and that is what
 * stays with reduced motion or where 3D is not available.
 */
export default function MowHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wide = useSyncExternalStore(watch, () => window.matchMedia(WIDE).matches, () => null);

  useEffect(() => {
    if (wide === null) return;
    const cv = canvas.current!;
    const side = wide ? 450 : 0;
    const span = 1500 + side * 2;
    const root = cv.closest<HTMLElement>(".mow")!;
    // The blurred stand-in goes once the sharp photo is ready to paint.
    const photo = root.querySelector<HTMLImageElement>(".mow-scene img")!;
    photo.decode().catch(() => {}).then(() => { photo.style.background = "none"; });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pin = root.querySelector<HTMLElement>(".mow-pin")!;
    const view = root.querySelector<HTMLElement>(".mow-scene")!;
    let live = true;
    let raf = 0;
    let shown = -1;
    let driven = -1;
    let m = { from: 0, short: false, run: 1, w: 0 };
    // The row of the photo at the bottom of the screen. Very wide screens cannot
    // show the whole lawn, so there the view follows the mower.
    let foot = 1900;
    let aim = 1900;
    let mow: import("./mow/scene").Mow | null = null;
    let pace: ReturnType<import("./mow/scene").Mow["pace"]> | null = null;

    const measure = () => {
      const w = view.offsetWidth;
      const from = parseFloat(getComputedStyle(view).getPropertyValue("--from")) * 0.01 * pin.clientHeight;
      if (mow && w !== m.w) mow.size(w, Math.min(w > 1100 ? 1.35 : 1.75, window.devicePixelRatio || 1));
      const cut = ((w - pin.clientWidth) / 2 / w) * span - side;
      if (mow) pace = mow.pace(cut, 1500 - cut);
      m = { from, short: (pin.clientHeight / w) * span < 1080, run: Math.max(1, root.offsetHeight - pin.clientHeight), w };
    };
    const draw = () => {
      // The view tips down from the sky to the grass while the first pass starts.
      const tilt = ease(part(shown, 0, 0.13));
      foot += (aim - foot) * 0.07;
      const to = pin.clientHeight - (m.w * foot) / span;
      view.style.transform = `translate3d(-50%, ${(m.from + (to - m.from) * tilt).toFixed(1)}px, 0)`;
      root.style.setProperty("--tilt", tilt.toFixed(3));
      // The panel steps aside for the mowing and comes back when it is done.
      const back = part(shown, 0.93, 0.985);
      root.style.setProperty("--dock", Math.max(1 - tilt * 2.4, back).toFixed(3));
      root.toggleAttribute("data-away", tilt > 0.45 && back === 0);
      if (!mow || !pace) return;
      const want = part(shown, 0.07, 0.95);
      const most = FASTEST / pace.length;
      const d = want - driven;
      driven = driven < 0 ? want : Math.abs(d) <= most ? want : driven + Math.sign(d) * most;
      root.style.setProperty("--day", driven.toFixed(3));
      const z = mow.draw(pace.at(driven), driven);
      aim = m.short ? 1672 + 160 * ease(part(-z, -10, -5.6)) : 1900;
      if (Math.abs(aim - foot) > 0.5) ask();
      if (driven !== want) ask();
    };
    const tick = () => {
      raf = 0;
      if (!live) return;
      const to = clamp(-root.getBoundingClientRect().top / m.run);
      shown = shown < 0 || Math.abs(to - shown) < 0.0003 ? to : shown + (to - shown) * 0.18;
      draw();
      if (shown !== to) ask();
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const again = () => {
      measure();
      ask();
    };
    root.setAttribute("data-live", "");
    measure();
    tick();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", again);
    const done = () => {
      // No 3D here: leave the finished lawn as it is.
      root.setAttribute("data-flat", "");
    };
    import("./mow/scene")
      .then((k) => k.mowScene(cv, `/images/hero/lawn-uncut${wide ? "-wide" : ""}.webp`, window.innerWidth < 1000, side))
      .then((made) => {
        if (!live) return made.dispose();
        mow = made;
        m.w = 0;
        measure();
        draw();
        cv.setAttribute("data-on", "");
      })
      .catch(done);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", again);
      mow?.dispose();
    };
  }, [wide]);

  return (
    <>
      <canvas key={String(wide)} ref={canvas} aria-hidden="true" />
      <span className="mow-light" aria-hidden="true" />
    </>
  );
}
