/** Helpers the scroll-driven openings share. */
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
/** Screens wider than they are tall get the photo with more yard on both sides. */
export const WIDE = "(min-aspect-ratio: 1/1)";
export const isWide = () => window.matchMedia(WIDE).matches;
export const watchWide = (tell: () => void) => {
  const q = window.matchMedia(WIDE);
  q.addEventListener("change", tell);
  return () => q.removeEventListener("change", tell);
};
