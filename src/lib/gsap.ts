"use client";

/**
 * The one place GSAP is set up. Only client components import this file,
 * so GSAP never loads on the server or from the root layout. Plugins are
 * registered once, the first time any animated component loads.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

/** Media queries shared by every scroll animation. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
