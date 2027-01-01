/**
 * Motion layer. No dependencies. It decorates the page after it has loaded:
 * it never hides anything that is already on screen, never edits elements a
 * framework owns beyond data-mk-* attributes and CSS variables, and does
 * nothing at all when the visitor asks for reduced motion.
 */

export type RevealFx = "rise" | "mask" | "left" | "right" | "zoom" | "tilt" | "wipe" | "open";

export interface MotionConfig {
  /** Elements that animate once as they scroll into view. */
  reveal?: Array<{ sel: string; fx: RevealFx; step?: number }>;
  /** Sections that open as they enter the screen. */
  sections?: string;
  /** Photos that drift slower than the page. Value is the travel in percent. */
  parallax?: Array<{ sel: string; amount?: number }>;
  /** Cards that lean toward the pointer. */
  tilt?: string;
  tiltMax?: number;
  /** Surfaces lit from the pointer position (styled through --mk-x and --mk-y). */
  spotlight?: string;
  /** Buttons that lean toward the pointer. */
  magnetic?: string;
  /** Ring that trails the real cursor and labels what is under it. */
  cursor?: { labels?: Array<[string, string]> } | false;
  /** Numbers that count up when first seen. */
  count?: string;
  /** Bar that fills as the page scrolls. */
  progress?: boolean;
  /** Small ring where a control was pressed. */
  press?: boolean;
  /** Horizontal rows that can be dragged with a mouse. */
  drag?: string;
  /** Client-side links cross over with a view transition. */
  pages?: boolean;
  /** Nothing inside these is touched. */
  exclude?: string;
}

const INTERACTIVE = "a[href],button,[role=button],summary,label[for],select";
const TYPING = "input,textarea,select,[contenteditable=true],iframe";

const media = (q: string) => typeof matchMedia === "function" && matchMedia(q).matches;
export const prefersReduced = () => media("(prefers-reduced-motion: reduce)");

type VTDocument = Document & { startViewTransition?: (cb: () => void | Promise<void>) => { finished: Promise<void>; ready: Promise<void> } };

export function initMotion(cfg: MotionConfig, flush: (fn: () => void) => void = (fn) => fn()): () => void {
  if (typeof window === "undefined" || prefersReduced()) return () => {};

  const root = document.documentElement;
  const ac = new AbortController();
  const { signal } = ac;
  const undo: Array<() => void> = [];
  const fine = media("(hover: hover) and (pointer: fine)");
  const excluded = (el: Element) => !!cfg.exclude && !!el.closest(cfg.exclude);
  const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));

  root.setAttribute("data-mk-on", "");
  undo.push(() => root.removeAttribute("data-mk-on"));

  /* ---- reveals, sections, parallax, counters: re-scanned as the page changes ---- */

  const seen = new WeakSet<Element>();
  const waiting = new Set<HTMLElement>();
  const show = (el: HTMLElement) => {
    if (!waiting.delete(el)) return;
    io.unobserve(el);
    el.setAttribute("data-mk-in", "");
    const ms = 1100 + Number(el.style.getPropertyValue("--mk-delay") || 0);
    window.setTimeout(() => {
      el.removeAttribute("data-mk-fx");
      el.removeAttribute("data-mk-in");
      el.style.removeProperty("--mk-delay");
    }, ms);
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) show(e.target as HTMLElement);
    },
    { rootMargin: "0px 0px -7% 0px", threshold: 0 },
  );
  const countIO = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        countIO.unobserve(e.target);
        countUp(e.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );

  const scan = () => {
    const vh = window.innerHeight;
    for (const rule of cfg.reveal ?? []) {
      const order = new Map<Element | null, number>();
      for (const el of all(rule.sel)) {
        if (seen.has(el)) continue;
        seen.add(el);
        // Anything already on screen stays exactly as it is.
        const box = el.getBoundingClientRect();
        if (excluded(el) || (box.width === 0 && box.height === 0) || box.top < vh * 0.94) continue;
        if (el.parentElement?.closest("[data-mk-fx]")) continue;
        const i = order.get(el.parentElement) ?? 0;
        order.set(el.parentElement, i + 1);
        if (i && rule.step) el.style.setProperty("--mk-delay", String(Math.min(i, 7) * rule.step));
        el.setAttribute("data-mk-fx", rule.fx);
        waiting.add(el);
        io.observe(el);
      }
    }
    if (cfg.sections) {
      for (const el of all(cfg.sections)) {
        if (seen.has(el) || excluded(el)) continue;
        seen.add(el);
        if (el.getBoundingClientRect().top > vh * 0.6) el.setAttribute("data-mk-section", "");
      }
    }
    for (const rule of cfg.parallax ?? []) {
      for (const el of all(rule.sel)) {
        if (el.hasAttribute("data-mk-parallax") || excluded(el)) continue;
        el.setAttribute("data-mk-parallax", "");
        el.style.setProperty("--mk-drift", `${rule.amount ?? 6}%`);
        el.style.setProperty("--mk-drift-n", String(rule.amount ?? 6));
      }
    }
    if (cfg.count) {
      for (const el of all(cfg.count)) {
        if (seen.has(el) || excluded(el)) continue;
        seen.add(el);
        countIO.observe(el);
      }
    }
  };

  let queued = 0;
  const queueScan = () => {
    if (queued) return;
    queued = window.setTimeout(() => {
      queued = 0;
      scan();
    }, 60);
  };
  scan();
  const mo = new MutationObserver((list) => {
    if (list.some((m) => m.addedNodes.length)) queueScan();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  undo.push(() => {
    mo.disconnect();
    io.disconnect();
    countIO.disconnect();
    window.clearTimeout(queued);
    waiting.forEach((el) => el.removeAttribute("data-mk-fx"));
  });

  // Keyboard focus, find-in-page and printing must never meet hidden content.
  document.addEventListener("focusin", (e) => {
    const host = (e.target as Element).closest<HTMLElement>("[data-mk-fx]");
    if (host) show(host);
  }, { signal });
  window.addEventListener("beforeprint", () => [...waiting].forEach(show), { signal });

  /* ---- pointer: one listener drives every cursor effect ---- */

  if (fine) {
    let lit: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    let pulled: HTMLElement | null = null;
    const max = cfg.tiltMax ?? 5;
    const reset = (el: HTMLElement | null, attr: string, ...props: string[]) => {
      if (!el) return;
      el.removeAttribute(attr);
      props.forEach((p) => el.style.removeProperty(p));
    };

    const ring = cfg.cursor ? document.createElement("div") : null;
    const tag = ring ? document.createElement("span") : null;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const point = (t: Element) => {
      const label = (cfg.cursor && cfg.cursor.labels?.find(([sel]) => t.closest(sel))?.[1]) || "";
      const kind = t.closest(TYPING) ? "off" : label ? "label" : t.closest(INTERACTIVE) ? "link" : "rest";
      if (ring!.dataset.on !== kind) ring!.dataset.on = kind;
      if (label && tag!.textContent !== label) tag!.textContent = label;
    };
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      ring!.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    if (ring && tag) {
      ring.className = "mk-cursor";
      ring.setAttribute("aria-hidden", "true");
      ring.append(tag);
      document.body.append(ring);
      undo.push(() => {
        cancelAnimationFrame(raf);
        ring.remove();
      });
      document.documentElement.addEventListener("mouseleave", () => ring.removeAttribute("data-on"), { signal });
      window.addEventListener("blur", () => ring.removeAttribute("data-on"), { signal });
      // Scrolling moves the page under a still pointer, so look again.
      let look = 0;
      window.addEventListener("scroll", () => {
        if (look || !ring.hasAttribute("data-on")) return;
        look = window.setTimeout(() => {
          look = 0;
          const under = document.elementFromPoint(tx, ty);
          if (under && ring.hasAttribute("data-on")) point(under);
        }, 90);
      }, { passive: true, signal });
      document.addEventListener("pointerdown", () => ring.setAttribute("data-down", ""), { signal });
      document.addEventListener("pointerup", () => ring.removeAttribute("data-down"), { signal });
    }

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || !(e.target instanceof Element)) return;
      const t = e.target;

      if (ring && tag) {
        tx = e.clientX;
        ty = e.clientY;
        if (!ring.hasAttribute("data-on")) {
          x = tx;
          y = ty;
        }
        point(t);
        if (!raf) raf = requestAnimationFrame(loop);
      }

      if (cfg.spotlight) {
        const el = t.closest<HTMLElement>(cfg.spotlight);
        if (el !== lit) {
          reset(lit, "data-mk-lit");
          lit = el;
          el?.setAttribute("data-mk-lit", "");
        }
        if (el) {
          const b = el.getBoundingClientRect();
          el.style.setProperty("--mk-x", `${(e.clientX - b.left).toFixed(0)}px`);
          el.style.setProperty("--mk-y", `${(e.clientY - b.top).toFixed(0)}px`);
        }
      }

      if (cfg.tilt) {
        const el = t.closest<HTMLElement>(cfg.tilt);
        if (el !== tilted) {
          reset(tilted, "data-mk-tilt", "rotate");
          tilted = el;
          el?.setAttribute("data-mk-tilt", "");
          el?.parentElement?.setAttribute("data-mk-stage", "");
        }
        if (el) {
          const b = el.getBoundingClientRect();
          const px = (e.clientX - b.left) / b.width - 0.5;
          const py = (e.clientY - b.top) / b.height - 0.5;
          const a = Math.min(1, Math.hypot(px, py) * 1.6) * max;
          el.style.rotate = `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${a.toFixed(2)}deg`;
        }
      }

      if (cfg.magnetic) {
        const el = t.closest<HTMLElement>(cfg.magnetic);
        if (el !== pulled) {
          reset(pulled, "data-mk-pull", "translate");
          pulled = el;
          el?.setAttribute("data-mk-pull", "");
        }
        if (el) {
          const b = el.getBoundingClientRect();
          const cap = (n: number, m: number) => Math.max(-m, Math.min(m, n));
          const dx = cap((e.clientX - b.left - b.width / 2) * 0.16, 9);
          const dy = cap((e.clientY - b.top - b.height / 2) * 0.22, 6);
          el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
        }
      }
    }, { passive: true, signal });
    document.documentElement.addEventListener("mouseleave", () => {
      reset(lit, "data-mk-lit");
      reset(tilted, "data-mk-tilt", "rotate");
      reset(pulled, "data-mk-pull", "translate");
      lit = tilted = pulled = null;
    }, { signal });
  }

  /* ---- press ring ---- */

  if (cfg.press) {
    document.addEventListener("pointerdown", (e) => {
      if (!(e.target instanceof Element) || e.button !== 0) return;
      const el = e.target.closest(INTERACTIVE);
      if (!el || excluded(el)) return;
      const dot = document.createElement("i");
      dot.className = "mk-press";
      dot.setAttribute("aria-hidden", "true");
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      document.body.append(dot);
      window.setTimeout(() => dot.remove(), 520);
    }, { passive: true, signal });
  }

  /* ---- scroll progress ---- */

  if (cfg.progress) {
    const bar = document.createElement("div");
    bar.className = "mk-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);
    undo.push(() => bar.remove());
    if (!CSS.supports("animation-timeline: scroll()")) {
      const paint = () => {
        const h = root.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
      };
      window.addEventListener("scroll", paint, { passive: true, signal });
      paint();
    }
  }

  /* ---- drag to scroll, mouse only; touch keeps native momentum ---- */

  if (cfg.drag && fine) {
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !(e.target instanceof Element)) return;
      const row = e.target.closest<HTMLElement>(cfg.drag!);
      if (!row || row.scrollWidth <= row.clientWidth + 4) return;
      const from = row.scrollLeft;
      const startX = e.clientX;
      let moved = false, v = 0, last = startX;
      const move = (m: PointerEvent) => {
        const d = m.clientX - startX;
        if (!moved && Math.abs(d) < 6) return;
        moved = true;
        row.setAttribute("data-mk-dragging", "");
        v = m.clientX - last;
        last = m.clientX;
        row.scrollLeft = from - d;
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (!moved) return;
        // A drag is not a click on whatever was under it.
        const stop = (c: Event) => {
          c.preventDefault();
          c.stopPropagation();
        };
        window.addEventListener("click", stop, { capture: true, once: true });
        window.setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60);
        row.scrollBy({ left: -v * 14, behavior: "smooth" });
        window.setTimeout(() => row.removeAttribute("data-mk-dragging"), 420);
      };
      window.addEventListener("pointermove", move, { signal });
      window.addEventListener("pointerup", up, { signal });
      window.addEventListener("pointercancel", up, { signal });
    }, { signal });
    document.addEventListener("dragstart", (e) => {
      if (e.target instanceof Element && e.target.closest(cfg.drag!)) e.preventDefault();
    }, { signal });
  }

  /* ---- page transitions ---- */

  const doc = document as VTDocument;
  if (cfg.pages && doc.startViewTransition) {
    let replaying = false;
    document.addEventListener("click", (e) => {
      if (replaying || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.closest("[data-no-transition]") || excluded(a)) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      // Replay the same click inside the transition, so every handler the link
      // already has still runs exactly as it would have.
      const run = () => {
        replaying = true;
        try {
          flush(() => a.click());
        } finally {
          replaying = false;
        }
      };
      // A second tap or a slow page ends a transition early. The page still changes.
      const t = doc.startViewTransition!(run);
      t.ready.catch(() => {});
      t.finished.catch(() => {});
    }, { capture: true, signal });
  }

  return () => {
    ac.abort();
    undo.forEach((fn) => fn());
  };
}

/** Counts the number inside an element up from zero, keeping its own format. */
function countUp(el: HTMLElement) {
  const node = el.childNodes.length === 1 && el.firstChild?.nodeType === 3 ? (el.firstChild as Text) : null;
  const final = node?.data ?? "";
  const m = final.match(/\d[\d,]*(\.\d+)?/);
  if (!node || !m) return;
  const target = Number(m[0].replace(/,/g, ""));
  if (!target || (target >= 1900 && target <= 2100 && !m[0].includes(","))) return; // years do not count
  const places = m[1] ? m[1].length - 1 : 0;
  const grouped = m[0].includes(",");
  const t0 = performance.now();
  let wrote = final;
  const tick = (now: number) => {
    if (node.data !== wrote) return; // the page changed it, so leave it alone
    const p = Math.min(1, (now - t0) / 1100);
    const n = target * (1 - Math.pow(1 - p, 4));
    const text = grouped ? Math.round(n).toLocaleString("en-US") : n.toFixed(places);
    wrote = p === 1 ? final : final.replace(m[0], text);
    node.data = wrote;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
