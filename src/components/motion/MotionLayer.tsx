"use client";

import { useEffect } from "react";
import { initMicro } from "./micro";
import { initMotion, prefersReduced, type MotionConfig } from "./motion-kit";
import { initSmooth } from "./smooth";

const CONFIG: MotionConfig = {
  // The page has its own reveals (Reveal, PhotoReveal). This only opens the
  // dark sections, once, on a timer, so nothing can sit half open.
  reveal: [{ sel: "main > section[data-surface=dark]:not(#top), footer", fx: "open" }],
  tilt: "#gallery li.zoom-frame",
  tiltMax: 7,
  magnetic: "a.bg-sage-light, .mow-dock div a, #gallery button.size-12",
  cursor: false,
  progress: false,
  press: true,
  drag: ".snap-track",
  exclude: "dialog, [data-no-motion]",
};

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };

/**
 * Site-wide cursor, press and section effects, plus the wipe when a menu link
 * jumps to another part of the page. Renders nothing, and does nothing under
 * reduced motion.
 */
export default function MotionLayer() {
  useEffect(() => initMotion(CONFIG), []);
  useEffect(() => initSmooth(), []);
  // Clippings are cut from one of the lawn photos. See .micro-bit in page.css.
  useEffect(() => initMicro(".snap-track > li", { burst: "a.bg-sage-light, .mow-dock div a, .glass-orb, form button[type=submit]", bits: 18 }), []);

  useEffect(() => {
    const doc = document as VTDocument;
    if (!doc.startViewTransition || prefersReduced()) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const id = link?.hash.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!link || !target || link.classList.contains("skip-link")) return;
      // Short hops scroll as usual. The wipe is for real jumps.
      if (Math.abs(target.getBoundingClientRect().top) < window.innerHeight * 0.8) return;
      e.preventDefault();
      const t = doc.startViewTransition!(() => {
        window.history.pushState(null, "", `#${id}`);
        target.scrollIntoView({ behavior: "instant", block: "start" });
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
      t.ready.catch(() => {});
      t.finished.catch(() => {});
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
