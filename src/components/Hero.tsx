import Image from "next/image";
import { site } from "@/lib/site";
import { seasons, type Season } from "@/lib/season";
import Stars from "./Stars";
import { PhoneIcon } from "./Icons";

export default function Hero({ season }: { season: Season }) {
  const info = seasons[season];

  return (
    <section
      id="top"
      data-surface="dark"
      className="relative isolate min-h-[100svh] overflow-hidden bg-night"
    >
      {/* The photo is the LCP element, so it paints straight away. Only a
          slow scale settle runs on it, never an opacity fade from zero. */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/lawn-1.jpg"
          alt="Freshly mowed backyard lawn with clean mowing stripes at a home in Madison, CT"
          fill
          priority
          sizes="100vw"
          quality={82}
          className="graded hero-settle object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-night/80 via-night/35 to-night/95"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-night/70 via-night/10 to-transparent"
          aria-hidden="true"
        />
        <div className="grain absolute inset-0" aria-hidden="true" />
      </div>

      <div className="container-x flex min-h-[100svh] flex-col pt-28 pb-10 sm:pb-14">
        {/* Corner details, set like a title card. */}
        <div
          className="hero-in eyebrow flex items-center justify-between gap-4 text-stone/75"
          style={{ "--hero-delay": "80ms" } as React.CSSProperties}
        >
          <span>Est. {site.established}</span>
          <span>
            {site.city}, {site.state}
          </span>
        </div>

        <div className="mt-auto">
          <p
            className="hero-in mb-6 inline-flex items-center gap-3 rounded-full border border-stone-light/20 bg-night/50 py-2 pr-4 pl-3 text-sm text-stone-light backdrop-blur-sm"
            style={{ "--hero-delay": "120ms" } as React.CSSProperties}
          >
            <span
              className="size-2 rounded-full"
              style={{ background: "var(--accent)" }}
              aria-hidden="true"
            />
            <span>{info.nowBooking}</span>
          </p>

          <h1 className="wordmark text-[clamp(2rem,calc((100vw-4rem)/9.8),7.5rem)] text-stone-light">
            <span className="line-mask" style={{ "--hero-delay": "180ms" } as React.CSSProperties}>
              <span>Triple G</span>
            </span>
            <span className="line-mask" style={{ "--hero-delay": "300ms" } as React.CSSProperties}>
              <span style={{ color: "var(--accent)" }}>Landscaping</span>
            </span>
          </h1>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
            <div
              className="hero-in"
              style={{ "--hero-delay": "460ms" } as React.CSSProperties}
            >
              <p className="font-accent text-[clamp(1.75rem,3.6vw,2.6rem)] leading-[1.1] text-stone-light italic">
                A lawn your neighbors notice.
              </p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone/80">
                Locally owned and operated, we provide reliable, dependable lawn
                care and landscaping for homes across {site.city} and the
                Connecticut shoreline.
              </p>
            </div>

            <div
              className="hero-in flex flex-col gap-4 lg:items-end"
              style={{ "--hero-delay": "580ms" } as React.CSSProperties}
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href="#contact"
                  className="btn-stripe lift inline-flex items-center justify-center rounded-full bg-sage-light px-8 py-4 font-display text-base font-bold tracking-[-0.01em] text-night transition-colors hover:bg-sage"
                >
                  Get a free quote
                </a>
                <a
                  href={`tel:${site.phoneHref}`}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border-2 border-stone-light/40 px-8 py-4 font-display text-base font-bold tracking-[-0.01em] text-stone-light transition-colors hover:border-stone-light hover:bg-stone-light/10"
                >
                  <PhoneIcon className="size-5" />
                  {site.phoneDisplay}
                </a>
              </div>

              <a
                href={site.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 text-sm text-stone/80 underline-offset-4 hover:text-stone-light hover:underline"
              >
                <Stars size={16} className="text-sage-light" />
                <span className="font-display font-extrabold tracking-[-0.01em] text-stone-light">
                  {site.rating.toFixed(1)} stars on Google
                </span>
                <span className="sr-only">(opens Google reviews in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mowing stripes along the bottom edge, drifting as you scroll. */}
      <div className="stripe-band stripe-drift absolute inset-x-0 bottom-0" aria-hidden="true" />
    </section>
  );
}
