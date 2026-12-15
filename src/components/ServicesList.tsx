"use client";

import Image from "next/image";
import { useState } from "react";
import Reveal from "./Reveal";

export type ServiceItem = {
  title: string;
  body: string;
  image: { src: string; alt: string };
  /** object-position for the crop, since the source photos are portrait. */
  focus?: string;
  inSeason: boolean;
};

/**
 * Numbered editorial list. On large screens a single photo frame sits beside
 * the list and swaps to whichever row is hovered or focused. On phones each
 * row carries its own photo.
 */
export default function ServicesList({
  services,
  seasonLabel,
}: {
  services: ServiceItem[];
  seasonLabel: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
      {/* Desktop photo frame. Every photo is stacked and cross-faded, so
          switching rows never waits on a network request. */}
      <div className="relative hidden lg:block">
        <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-3xl bg-moss-dark">
          {services.map((service, i) => (
            <div
              key={service.image.src}
              className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
              style={{
                opacity: i === active ? 1 : 0,
                transform: i === active ? "scale(1)" : "scale(1.04)",
              }}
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
          <div className="grain absolute inset-0" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 to-transparent p-6 pt-16">
            <p className="font-display text-sm font-bold tracking-[0.14em] text-stone-light uppercase">
              {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
            </p>
          </div>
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
              onMouseEnter={() => setActive(i)}
              className="group grid grid-cols-[3rem_1fr] gap-x-4 py-7 outline-offset-4 sm:grid-cols-[4.5rem_1fr] sm:py-8"
            >
              <span
                className={`font-display text-2xl font-black tracking-[-0.04em] transition-colors sm:text-4xl ${
                  i === active ? "text-moss-dark" : "text-moss/30"
                } group-hover:text-moss-dark`}
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h3 className="text-2xl text-moss-dark sm:text-[2rem]">
                    {service.title}
                  </h3>
                  {service.inSeason && (
                    <span className="rounded-full bg-moss-dark px-3 py-1 font-display text-[0.7rem] font-bold tracking-[0.12em] text-[color:var(--accent)] uppercase">
                      Booking now for {seasonLabel.toLowerCase()}
                    </span>
                  )}
                </div>
                <p className="mt-3 max-w-xl leading-relaxed text-moss/75 sm:text-lg">
                  {service.body}
                </p>

                {/* Phone and tablet photo. */}
                <div className="wipe relative mt-5 aspect-[4/3] overflow-hidden rounded-2xl bg-moss-dark sm:aspect-[16/9] lg:hidden">
                  <Image
                    src={service.image.src}
                    alt={service.image.alt}
                    fill
                    sizes="(min-width: 640px) 80vw, 100vw"
                    className="graded object-cover"
                    style={{ objectPosition: service.focus ?? "center" }}
                  />
                  <div className="grain absolute inset-0" aria-hidden="true" />
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}
