/**
 * The site re-themes itself by season. The page revalidates hourly, so the
 * season is worked out on the server from today's date in Connecticut and
 * the HTML always arrives in the right state, with no flash on load.
 *
 * The accent colour, the order of the services and the opening scene change. The
 * base black and moss palette stays fixed so the brand looks the same all year.
 */
export type Season = "spring" | "summer" | "fall" | "winter";

export type ServiceKey =
  | "mowing"
  | "mulching"
  | "cleanups"
  | "snow"
  | "aeration"
  | "trees"
  | "landscaping";

type SeasonInfo = {
  label: string;
  /** Accent for stripes, labels, and season tags. Not used on buttons. */
  accent: string;
  /** Plain line shown in the hero. */
  nowBooking: string;
  /** Services tagged "Booking now", in the order they lead the list. */
  inSeason: ServiceKey[];
};

export const seasons: Record<Season, SeasonInfo> = {
  spring: {
    label: "Spring",
    accent: "#b4d77a",
    nowBooking: "Now booking spring cleanups, mulching, and weekly mowing",
    inSeason: ["cleanups", "mulching", "mowing", "aeration"],
  },
  summer: {
    label: "Summer",
    accent: "#adc48a",
    nowBooking: "Now booking weekly mowing and bed maintenance",
    inSeason: ["mowing", "mulching", "trees"],
  },
  fall: {
    label: "Fall",
    accent: "#d9a35a",
    nowBooking: "Now booking fall cleanups and aeration",
    inSeason: ["cleanups", "aeration", "mowing"],
  },
  winter: {
    label: "Winter",
    accent: "#dcebf2",
    nowBooking: "Now booking snow and ice removal",
    inSeason: ["snow"],
  },
};

export function getSeason(date: Date = new Date()): Season {
  // To look at another season on your own computer: SEASON=fall npm run build
  const asked = process.env.SEASON as Season | undefined;
  if (asked && asked in seasons) return asked;
  const month = Number(
    new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "America/New_York",
    }).format(date),
  );
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "fall";
  return "winter";
}
