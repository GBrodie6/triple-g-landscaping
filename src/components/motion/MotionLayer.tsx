"use client";

import { useEffect } from "react";
import { initMotion, prefersReduced, type MotionConfig } from "./motion-kit";

const CONFIG: MotionConfig = {
  // The page has its own reveals (Reveal, PhotoReveal). This only opens the
  // dark sections, once, on a timer, so nothing can sit half open.
  reveal: [{ sel: "main > section[data-surface=dark]:not(#top), footer", fx: "open" }],
  tilt: "#reviews li",
  tiltMax: 3,
  magnetic: "a.bg-sage-light, #top a.border-2, #gallery button.size-12",
  cursor: { labels: [["#gallery [data-photo]", "Open"]] },
  progress: true,
  press: true,
  drag: ".snap-track",
  exclude: "dialog, [data-no-motion]",
};

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/**
 * Site-wide cursor, press and section effects, plus the wipe when a menu link
 * jumps to another part of the page. Renders nothing, and does nothing under
 * reduced motion.
 */
export default function MotionLayer() {
  useEffect(() => initMotion(CONFIG), []);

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
      doc.startViewTransition!(() => {
        window.history.pushState(null, "", `#${id}`);
        target.scrollIntoView({ behavior: "instant", block: "start" });
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }).ready.catch(() => {});
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
