"use client";

import { useEffect, useRef, useState } from "react";
import { Images, MessageCircle, Phone, Sprout, Star } from "lucide-react";
import { site } from "@/lib/site";
import { glassBar } from "./motion/glass";
import "./glass-nav.css";

const TABS = [
  { id: "services", label: "Services", Icon: Sprout },
  { id: "gallery", label: "Work", Icon: Images },
  { id: "reviews", label: "Reviews", Icon: Star },
  { id: "contact", label: "Quote", Icon: MessageCircle },
];

/**
 * Glass bar on phones: jumps to a section, with a round Call button beside it.
 * The lens sits under the section being read and can be dragged.
 */
export default function MobileCallBar() {
  const bar = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1);

  useEffect(() => glassBar(bar.current!), []);

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const n = TABS.findIndex((t) => t.id === e.target.id);
          if (e.isIntersecting) setAt(n);
          else setAt((was) => (was === n && e.boundingClientRect.top > 0 ? n - 1 : was));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const t of TABS) {
      const el = document.getElementById(t.id);
      if (el) seen.observe(el);
    }
    return () => seen.disconnect();
  }, []);

  return (
    <nav className="glass-dock" aria-label="Quick links">
      <div ref={bar} className="glass-nav" data-at={at} style={{ "--tabs": TABS.length } as React.CSSProperties}>
        <span className="glass-plate" aria-hidden="true" />
        <span className="glass-lens" aria-hidden="true" />
        {TABS.map(({ id, label, Icon }, i) => (
          <a key={id} href={`#${id}`} aria-current={i === at ? "true" : undefined}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </div>
      <a href={`tel:${site.phoneHref}`} className="glass-orb" aria-label={`Call ${site.phoneDisplay}`}>
        <span className="glass-plate" aria-hidden="true" />
        <Phone aria-hidden="true" />
      </a>
    </nav>
  );
}
