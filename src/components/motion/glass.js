// The glass tab bar. The blurred area never moves or changes size, because
// iPhones flicker when it does. Only the lens on top of it is animated.

const lum = (css) => {
  const m = css.match(/[\d.]+/g)?.map(Number);
  if (!m || m.length < 3 || (m[3] ?? 1) < 0.5) return null;
  return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
};

/** How light the page is behind one point: 0 to 1, or null when unknown. */
function behind(bar, x, y) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (bar.contains(el)) continue;
    // A section can state its own lightness, for grounds painted behind it.
    const own = el.closest("[data-tone]");
    if (own) return Number(own.getAttribute("data-tone"));
    const s = getComputedStyle(el);
    if (s.position === "fixed") continue;
    if (s.backgroundImage.includes("gradient")) {
      const v = (s.backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).map(lum).filter((n) => n !== null);
      if (v.length) return v.reduce((a, b) => a + b, 0) / v.length;
    }
    const l = lum(s.backgroundColor);
    if (l !== null) return l;
  }
  return null;
}

/**
 * The lens stretches as it travels, and swells and turns clear under a finger.
 * Slide along the bar and let go to open the tab under it. Slide off the end and
 * the lens pinches off like a drop and is taken in by the round button. A plain
 * tap is left alone. Icons turn white over dark parts of the page.
 * The tab you are on comes from data-at (-1 for none).
 * @param {HTMLElement} bar
 * @returns {() => void}
 */
export function glassBar(bar) {
  const ctrl = new AbortController();
  const { signal } = ctrl;
  const host = bar.parentElement;
  const lens = bar.querySelector(".glass-lens");
  const tabs = [...bar.querySelectorAll(":scope > :is(a, button)")];
  const last = tabs.length - 1;
  const orb = host.querySelector(".glass-orb");
  // Places the lens can be: every tab, then the round button.
  const spots = orb ? [...tabs, orb] : tabs;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---- light or dark glass ---- */
  let timer = 0;
  const tone = () => {
    timer = 0;
    const b = host.getBoundingClientRect();
    if (!b.width) return;
    // Three rows, and the lightest one decides: dark words on light glass can be
    // read over anything, white words over half a white page cannot.
    const rows = [0.12, 0.5, 0.88].map((y) => {
      const seen = [0.08, 0.35, 0.65, 0.92].map((k) => behind(host, b.left + b.width * k, b.top + b.height * y)).filter((n) => n !== null);
      return seen.length ? seen.reduce((a, c) => a + c, 0) / seen.length : null;
    }).filter((n) => n !== null);
    if (!rows.length) return;
    const l = Math.max(...rows);
    // A gap between the two limits, so it cannot flip back and forth.
    if (l < 0.4) host.setAttribute("data-dark", "");
    else if (l > 0.56) host.removeAttribute("data-dark");
  };
  // Read once the page has stopped moving, never while it scrolls.
  const askTone = () => { window.clearTimeout(timer); timer = window.setTimeout(tone, 110); };
  window.addEventListener("scroll", askTone, { passive: true, signal });
  window.addEventListener("resize", askTone, { signal });
  window.addEventListener("load", askTone, { signal });
  tone();
  askTone();

  /* ---- the lens ----
     Handed to the browser as one finished animation, so it stays smooth even
     while the next page is loading. Only transforms and opacity move. */
  const home = () => Number(bar.dataset.at);
  let x = Math.max(0, home());
  let held = false;
  let run = null;
  const put = (at, sx = 1, sy = 1) => {
    if (at <= last) return `translate3d(${(at * 100).toFixed(2)}%, 0, 0) scale(${sx}, ${sy})`;
    // Between the bar and the button: longest halfway, a circle at the end.
    const k = Math.min(1, at - last);
    const w = lens.offsetWidth;
    const a = last * w;
    const b = orb.getBoundingClientRect().left + orb.offsetWidth / 2 - bar.getBoundingClientRect().left - lens.offsetLeft - w / 2;
    const pull = Math.sin(Math.PI * k);
    const fit = (orb.offsetWidth + 12) / w;
    return `translate3d(${(a + (b - a) * k).toFixed(1)}px, 0, 0) scale(${(sx + (fit - sx) * k + pull * 0.22).toFixed(3)}, ${(sy + (1.36 - sy) * k - pull * 0.34).toFixed(3)})`;
  };
  const glide = (to) => {
    const from = x;
    x = to;
    const start = lens.style.transform || put(from);
    lens.style.transform = put(to);
    run?.cancel();
    if (still.matches || (from === to && start === put(to))) return;
    const far = Math.min(3, Math.abs(to - from));
    run = lens.animate(
      [
        { transform: start, easing: "cubic-bezier(0.4, 0, 0.7, 1)" },
        { transform: put(from + (to - from) * 0.62, 1 + far * 0.09, 1 - far * 0.035), offset: 0.36, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
        { transform: put(to + Math.sign(to - from) * 0.035, 0.985, 1.015), offset: 0.74, easing: "ease-in-out" },
        { transform: put(to) },
      ],
      { duration: 340 + far * 50 },
    );
  };
  const settle = () => {
    const at = home();
    bar.toggleAttribute("data-none", at < 0);
    if (at >= 0 && !held && at !== x) glide(at);
  };
  bar.toggleAttribute("data-none", home() < 0);
  lens.style.transform = put(x);
  const mo = new MutationObserver(settle);
  mo.observe(bar, { attributes: true, attributeFilter: ["data-at"] });

  /* ---- finger ---- */
  let from = null;
  let ended = 0;
  const under = (cx) => {
    const a = tabs[0].getBoundingClientRect();
    const z = tabs[last].getBoundingClientRect();
    const end = z.left + z.width / 2;
    if (orb && cx > end) {
      const o = orb.getBoundingClientRect();
      return last + Math.min(1, (cx - end) / (o.left + o.width / 2 - end));
    }
    return Math.max(0, Math.min(last, ((cx - a.left - a.width / 2) / (z.left - a.left)) * last));
  };
  const mark = (n) => spots.forEach((t, i) => t.toggleAttribute("data-under", i === n));
  const drop = (to) => {
    from = null;
    if (!held) return;
    held = false;
    bar.removeAttribute("data-held");
    mark(-1);
    host.style.removeProperty("--near");
    if (to > last) {
      // Taken in: the button swells and a ring runs out from it.
      orb.removeAttribute("data-took");
      void orb.offsetWidth;
      orb.setAttribute("data-took", "");
      run?.cancel();
      x = Math.max(0, home());
      if (!still.matches) lens.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 700 });
      lens.style.transform = put(x);
      return;
    }
    glide(typeof to === "number" ? to : Math.max(0, home()));
  };
  const down = (e) => { if (e.button === 0) from = { x: e.clientX, id: e.pointerId }; };
  bar.addEventListener("pointerdown", down, { signal });
  orb?.addEventListener("pointerdown", down, { signal });
  const move = (e) => {
    if (!from || e.pointerId !== from.id) return;
    if (!held) {
      if (Math.abs(e.clientX - from.x) < 8) return;
      held = true;
      try { bar.setPointerCapture(e.pointerId); } catch { /* finger already up */ }
      bar.setAttribute("data-held", "");
      run?.cancel();
    }
    x = under(e.clientX);
    lens.style.transform = put(x, 1.13, 1.19);
    // The button leans toward a drop that is on its way.
    host.style.setProperty("--near", x > last ? Math.sin(Math.PI * Math.min(1, (x - last) * 1.15)).toFixed(3) : "0");
    mark(Math.round(x));
  };
  bar.addEventListener("pointermove", move, { signal });
  orb?.addEventListener("pointermove", (e) => { if (!held) move(e); }, { signal });
  orb?.addEventListener("pointerup", () => { if (!held) from = null; }, { signal });
  orb?.addEventListener("pointercancel", () => { if (!held) from = null; }, { signal });
  bar.addEventListener("pointerup", (e) => {
    const n = held ? Math.round(under(e.clientX)) : -1;
    drop(n);
    if (n < 0) return;
    ended = performance.now();
    // The lens lands first, then the page opens.
    if (n > last) orb.click();
    else requestAnimationFrame(() => tabs[n].click());
    // If that tab did not open a page, the lens goes home.
    window.setTimeout(settle, 700);
  }, { signal });
  bar.addEventListener("pointercancel", () => drop(), { signal });
  // Taking the finger over from a tab also reports a loss, on the tab itself.
  bar.addEventListener("lostpointercapture", (e) => { if (e.target === bar) drop(); }, { signal });
  // The browser's own click after a drag is part of the drag.
  bar.addEventListener("click", (e) => {
    if (e.isTrusted && performance.now() - ended < 400) { e.preventDefault(); e.stopPropagation(); }
  }, { capture: true, signal });
  bar.addEventListener("click", (e) => {
    const n = tabs.findIndex((t) => t.contains(e.target));
    if (n < 0 || held || bar.hasAttribute("data-none")) return;
    glide(n);
    window.setTimeout(() => { if (home() !== x) settle(); }, 1500);
  }, { signal });
  host.addEventListener("dragstart", (e) => e.preventDefault(), { signal });

  return () => { ctrl.abort(); mo.disconnect(); window.clearTimeout(timer); run?.cancel(); };
}
