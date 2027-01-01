import Reveal from "./Reveal";
import ServicesList, { type ServiceItem } from "./ServicesList";
import { seasons, type Season } from "@/lib/season";
import { servicePath, services } from "@/lib/services";

export default function Services({ season }: { season: Season }) {
  const inSeason = seasons[season].inSeason;

  // In-season services lead, in the season's own order; the rest keep
  // their usual order after them.
  const ordered: ServiceItem[] = [
    ...inSeason.map((key) => services.find((s) => s.key === key)!),
    ...services.filter((s) => !inSeason.includes(s.key)),
  ].map(({ key, title, body, image, focus }) => ({ title, body, image, focus, href: servicePath(key), inSeason: inSeason.includes(key) }));

  return (
    <section id="services" className="tg-services bg-stone py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
          <div>
            <h2 className="tg-title text-moss-dark">Services</h2>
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
