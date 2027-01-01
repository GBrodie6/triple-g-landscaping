import type { Moment } from "./year";
import { part } from "./scroll";

export type YardSeason = "fall" | "winter" | "spring";

const PLAIN: Moment = { color: 0, leaves: 0, gust: 0, flakes: 0, snow: 0, dusk: 0, truck: 0, spring: 0, mulch: 0, grow: 0 };

/** What the yard looks like with the scroll at `p`, from 0 to 1. At 0 it matches
    the still pictures (scripts/season-stills.mjs), so make those again after a change. */
export const moments: Record<YardSeason, (p: number) => Moment> = {
  // The trees have turned. The last leaves come down, then they are blown off the lawn.
  fall: (p) => ({ ...PLAIN, color: 1, leaves: 0.42 + part(p, 0, 0.5) * 0.58, gust: part(p, 0.52, 0.92) }),
  // It has snowed, and the truck comes to clear the drive.
  winter: (p) => ({ ...PLAIN, snow: 1, dusk: 1, flakes: 1, truck: part(p, 0.1, 0.92) }),
  // The bed along the drive is mulched and planted while the shrubs open.
  spring: (p) => ({ ...PLAIN, spring: 0.3 + part(p, 0, 0.5) * 0.7, mulch: part(p, 0.16, 0.55), grow: part(p, 0.42, 0.92) }),
};
