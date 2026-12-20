"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Band between the hero and the services list: a close crop of a freshly
 * striped lawn that runs on from the dark foot of the hero. As the band
 * scrolls through the viewport the lawn pans slowly left to right, the
 * direction of a mowing pass. The whole lawn is always in full view, so
 * there is never a half-revealed state. Still under reduced motion.
 */
export default function GrassDivider() {
  const root = useRef<HTMLDivElement>(null);
  const lawn = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          lawn.current,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative isolate h-[clamp(190px,19vw,290px)] overflow-hidden bg-night"
      aria-hidden="true"
    >
      {/* Wider than the band so the pan never shows an edge. */}
      <div
        ref={lawn}
        className="absolute inset-y-0 -inset-x-[12%] will-change-transform"
      >
        <Image
          src="/images/lawn-strip.jpg"
          alt=""
          fill
          sizes="125vw"
          className="graded object-cover object-[50%_30%]"
        />
      </div>

      {/* The lawn comes up out of the dark foot of the hero. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-night via-night/60 to-transparent" />
    </div>
  );
}
