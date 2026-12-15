import Reveal from "./Reveal";
import ServicesList, { type ServiceItem } from "./ServicesList";
import { seasons, type Season, type ServiceKey } from "@/lib/season";

const services: (Omit<ServiceItem, "inSeason"> & { key: ServiceKey })[] = [
  {
    key: "mowing",
    title: "Weekly Mowing",
    body: "Clean cut, same day every week.",
    image: {
      src: "/images/mow-1.jpg",
      alt: "Red walk-behind mower cutting fresh stripes into a lawn at dusk in Madison, CT",
    },
    focus: "50% 62%",
  },
  {
    key: "mulching",
    title: "Mulching & Bed Maintenance",
    body: "Fresh mulch, weeded beds, and shaped shrubs, the detail work that makes the whole property look cared for.",
    image: {
      src: "/images/mulch-3.jpg",
      alt: "Fresh mulch and rounded boxwoods sweeping along a paver walkway at a Madison, CT home",
    },
    focus: "50% 52%",
  },
  {
    key: "cleanups",
    title: "Spring & Fall Cleanups",
    body: "Seasonal cleanups, keeping your property in top-notch condition year round.",
    image: {
      src: "/images/cleanup-3.jpg",
      alt: "Landscaper with a backpack blower moving a long row of fall leaves off a lawn in Madison, CT",
    },
    focus: "50% 50%",
  },
  {
    key: "snow",
    title: "Snow & Ice Removal",
    body: "Driveways and walkways cleared after each storm, and salt applied to keep you safe.",
    image: {
      src: "/images/snow-2.jpg",
      alt: "Driveway plowed clear to the pavement up to the garage at a Madison, CT home after a snowstorm",
    },
    focus: "50% 42%",
  },
  {
    key: "aeration",
    title: "Aeration & Lawn Renovation",
    body: "Aeration, dethatching, and overseeding to fix compacted or thin lawns and get real grass growing back.",
    image: {
      src: "/images/aeration-1.jpg",
      alt: "Yellow stand-on aerator on a green lawn in front of a white colonial home in Madison, CT",
    },
    focus: "50% 55%",
  },
  {
    key: "trees",
    title: "Tree & Shrub Care",
    body: "Pruning and trimming that keeps trees and shrubs healthy and shaped right, done at the times of year that actually help growth.",
    image: {
      src: "/images/flowerbed-5.jpg",
      alt: "Mulch bed curved around a mature oak with clipped evergreen shrubs on a Madison, CT lawn",
    },
    focus: "50% 50%",
  },
  {
    key: "landscaping",
    title: "General Landscaping",
    body: "Design and installation for new landscaping features, plus ongoing upkeep for larger properties.",
    image: {
      src: "/images/flowerbed-1.jpg",
      alt: "Brick walkway curving past mulched beds of lavender and shrubs at the front of a shoreline Connecticut home",
    },
    focus: "50% 45%",
  },
];

export default function Services({ season }: { season: Season }) {
  const inSeason = seasons[season].inSeason;

  // In-season services lead, in the season's own order; the rest keep
  // their usual order after them.
  const ordered: ServiceItem[] = [
    ...inSeason.map((key) => services.find((s) => s.key === key)!),
    ...services.filter((s) => !inSeason.includes(s.key)),
  ].map(({ key, ...rest }) => ({ ...rest, inSeason: inSeason.includes(key) }));

  return (
    <section id="services" className="bg-stone py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
          <div>
            <h2 className="eyebrow text-ink">Our Services</h2>
            <div className="accent-rule mt-4" aria-hidden="true" style={{ "--accent": "var(--color-moss)" } as React.CSSProperties} />
          </div>
          <p className="text-xl leading-relaxed text-moss/85 sm:text-2xl sm:leading-relaxed">
            A full range of landscaping services, from weekly lawn care to bigger
            seasonal work.
          </p>
        </Reveal>

        <ServicesList services={ordered} seasonLabel={seasons[season].label} />
      </div>
    </section>
  );
}
