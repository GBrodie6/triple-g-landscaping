"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import PhotoReveal from "./PhotoReveal";
import Reveal from "./Reveal";

export type ServiceItem = {
  title: string;
  body: string;
  image: { src: string; alt: string };
  /** object-position for the crop, since the source photos are portrait. */
  focus?: string;
  inSeason: boolean;
  href: string;
};

/**
 * Editorial list. On large screens the whole list fits beside one photo frame.
 * Pointing at a row, or tabbing to it, opens its line of copy and wipes its
 * photo in. Each new photo is wiped over the last one on a timer, so it can
 * never sit half open. On phones each row carries its own photo.
 */
export default function ServicesList({
  services,
  seasonLabel,
}: {
  services: ServiceItem[];
  seasonLabel: string;
}) {
  const [{ active, last }, setShown] = useState({ active: 0, last: 0 });

  const show = (i: number) =>
    setShown((s) => (s.active === i ? s : { active: i, last: s.active }));

  return (
    <div className="service-two mt-14 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
      {/* Desktop photo frame. Every photo is stacked and cross-faded, so
          switching rows never waits on a network request. */}
      <div className="relative hidden lg:block">
        <div className="service-frame sticky top-28 aspect-[4/5] overflow-hidden rounded-3xl bg-moss-dark">
          {services.map((service, i) => (
            <div
              key={service.image.src}
              className="service-photo absolute inset-0"
              data-state={i === active ? "on" : i === last ? "last" : undefined}
              aria-hidden={i === active ? undefined : true}
            >
              <Image
                src={service.image.src}
                alt={i === active ? service.image.alt : ""}
                fill
                sizes="(min-width: 1024px) 40vw, 1px"
                className="graded object-cover"
                style={{ objectPosition: service.focus ?? "center" }}
              />
            </div>
          ))}
        </div>
      </div>

      <ol className="border-t border-moss/20">
        {services.map((service, i) => (
          <Reveal
            key={service.title}
            as="li"
            delay={Math.min(i, 3) * 70}
            className="border-b border-moss/20"
          >
            <div
              onMouseEnter={() => show(i)}
              onFocus={() => show(i)}
              data-reading={i === active ? "" : undefined}
              className="service-row py-7 sm:py-8"
            >

              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="text-2xl text-moss-dark sm:text-[2rem]">
                    <Link href={service.href} className="service-link">
                      {service.title}
                    </Link>
                  </h3>
                  {service.inSeason && (
                    <span className="rounded-full bg-moss-dark px-3 py-1 font-display text-[0.85rem] font-bold text-[color:var(--accent)]">
                      Booking now for {seasonLabel.toLowerCase()}
                    </span>
                  )}
                </div>
                <div className="service-copy">
                  <p className="mt-3 max-w-xl leading-relaxed text-moss/75 sm:text-lg">
                    {service.body}
                  </p>
                </div>

                {/* Phone and tablet photo. */}
                <PhotoReveal
                  radius={16}
                  className="relative mt-5 aspect-[4/3] overflow-hidden rounded-2xl bg-moss-dark sm:aspect-[16/9] lg:hidden"
                >
                  <Image
                    src={service.image.src}
                    alt={service.image.alt}
                    fill
                    sizes="(min-width: 640px) 80vw, 100vw"
                    className="graded object-cover"
                    style={{ objectPosition: service.focus ?? "center" }}
                  />
                </PhotoReveal>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
