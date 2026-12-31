// Small responses, shared by the whole site. No dependencies, and nothing runs
// for a visitor who asks for reduced motion.

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Rows lean and stretch with the speed of the scroll, then settle like jelly.
 * @param {string} selector rows that react
 * @param {{ burst?: string, bits?: number }} [opts] burst: buttons that throw
 *   out a few bits when pressed (styled through .micro-bit)
 * @returns {() => void}
 */
export function initMicro(selector, opts = {}) {
  if (still()) return () => {};
  const ctrl = new AbortController();
  const { signal } = ctrl;

  let v = 0;
  let last = window.scrollY;
  let raf = 0;
  let rows = [];
  const tick = () => {
    const y = window.scrollY;
    v += ((y - last) * 0.055 - v) * 0.16;
    last = y;
    const lean = Math.max(-1, Math.min(1, v));
    for (const el of rows) el.style.setProperty("--vel", Math.abs(lean) < 0.004 ? "0" : lean.toFixed(3));
    raf = Math.abs(v) > 0.004 ? requestAnimationFrame(tick) : 0;
  };
  window.addEventListener("scroll", () => {
    if (raf) return;
    // Only what is on screen, looked up once per burst of scrolling.
    rows = [...document.querySelectorAll(selector)].filter((el) => {
      const b = el.getBoundingClientRect();
      return b.bottom > -200 && b.top < window.innerHeight + 200;
    });
    last = window.scrollY;
    raf = requestAnimationFrame(tick);
  }, { passive: true, signal });

  if (opts.burst) {
    document.addEventListener("pointerdown", (e) => {
      if (!(e.target instanceof Element) || e.button !== 0) return;
      const el = e.target.closest(opts.burst);
      if (!el) return;
      const n = opts.bits ?? 14;
      const box = document.createElement("div");
      box.className = "micro-burst";
      box.setAttribute("aria-hidden", "true");
      box.style.left = `${e.clientX}px`;
      box.style.top = `${e.clientY}px`;
      for (let i = 0; i < n; i++) {
        const bit = document.createElement("i");
        bit.className = "micro-bit";
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
        const d = 50 + Math.random() * 90;
        bit.style.setProperty("--dx", `${(Math.cos(a) * d).toFixed(0)}px`);
        bit.style.setProperty("--dy", `${(Math.sin(a) * d).toFixed(0)}px`);
        bit.style.setProperty("--r", `${(Math.random() * 720 - 360).toFixed(0)}deg`);
        bit.style.setProperty("--n", String(i));
        box.append(bit);
      }
      document.body.append(box);
      window.setTimeout(() => box.remove(), 1000);
    }, { passive: true, signal });
  }
  return () => {
    ctrl.abort();
    cancelAnimationFrame(raf);
  };
}
