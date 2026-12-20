"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Band between the hero and the services list: a close crop of a striped
 * lawn. Before the pass it sits dim and soft; as the band scrolls through
 * the viewport a clip edge sweeps left to right and the fresh stripes come
 * through behind it, like one mowing pass. Under reduced motion the cut
 * lawn simply shows.
 */

const STRIP = "/images/lawn-strip.jpg";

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

  return (
    <div
      ref={root}
      className="grass-band relative isolate h-[clamp(150px,15vw,220px)] overflow-hidden bg-moss-deep"
      aria-hidden="true"
    >
      {/* Before the pass: the same lawn, dim and soft. */}
      <div className="absolute inset-0">
        <Image
          src={STRIP}
          alt=""
          fill
          sizes="100vw"
          className="grass-uncut object-cover object-[50%_30%]"
        />
        <div className="absolute inset-0 bg-moss-deep/45" />
      </div>

      {/* After the pass: the fresh stripes. */}
      <div ref={cut} className="grass-cut absolute inset-0">
        <Image src={STRIP} alt="" fill sizes="100vw" className="graded object-cover object-[50%_30%]" />
      </div>

      {/* The cutting edge. Light catches the fresh side, the uncut side
          falls into shade. Moves by transform only. */}
      <div ref={edge} className="grass-edge pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-stone-light/12 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-16 translate-x-full bg-gradient-to-r from-night/40 to-transparent" />
      </div>

      {/* The band fades up into the dark foot of the hero. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-night to-transparent" />
    </div>
  );
}
