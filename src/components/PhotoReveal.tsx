"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Photo frame that opens once, on a timer, when it is well inside the
 * viewport: the frame grows from a slightly inset rounded rectangle to its
 * full size while the photo settles from a small zoom. It plays through in
 * about a second and never sits half-revealed if scrolling stops. Under
 * reduced motion the photo is simply there.
 */
export default function PhotoReveal({
  children,
  className,
  radius,
}: {
  children: ReactNode;
  className?: string;
  /** Corner radius of the frame in px, so the clip keeps the same corners. */
  radius: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const frame = ref.current;
        if (!frame) return;
        const img = frame.querySelector("img");
        const tl = gsap.timeline({
          paused: true,
          defaults: { overwrite: "auto" },
        });
        tl.fromTo(
          frame,
          { clipPath: `inset(7% 6% 7% 6% round ${radius}px)` },
          {
            clipPath: `inset(0% 0% 0% 0% round ${radius}px)`,
            duration: 1.1,
            ease: "expo.out",
          },
          0,
        );
        if (img) {
          tl.fromTo(
            img,
            { scale: 1.14 },
            { scale: 1, duration: 1.5, ease: "power3.out" },
            0,
          );
        }
        ScrollTrigger.create({
          trigger: frame,
          start: "top 82%",
          end: "max",
          once: true,
          onEnter: () => tl.play(),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className={`photo-reveal ${className ?? ""}`}
      style={{ "--reveal-r": `${radius}px` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
