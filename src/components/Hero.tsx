import Image from "next/image";
import { site } from "@/lib/site";
import MowHero from "./MowHero";
import Stars from "./Stars";
import { PhoneIcon } from "./Icons";

const lines = ["Triple G", "Landscaping"];

export default function Hero() {
  return (
    <section id="top" data-surface="dark" className="mow">
      <div className="mow-pin">
        {/* The name stands in the sky, behind the trees. */}
        <h1 className="mow-word" aria-label={site.name}>
          {lines.map((line, n) => (
            <span key={line} aria-hidden="true">
              {[...line].map((c, i) => (
                <i key={i} style={{ "--c": i + n * 8 } as React.CSSProperties}>
                  {c === " " ? "\u00a0" : c}
                </i>
              ))}
            </span>
          ))}
        </h1>
        <div className="mow-scene">
          <Image
            src="/images/hero/lawn-cut.webp"
            alt="Striped front lawn mowed by Triple G Landscaping in Madison, CT"
            width={1500}
            height={1900}
            priority
            sizes="(max-aspect-ratio: 1/1) 95vh, 100vw"
            quality={82}
          />
          <MowHero />
        </div>
        <div className="mow-dock">
          <p>
            Weekly mowing, mulching, cleanups and snow removal in {site.city} and the
            Connecticut shoreline.
          </p>
          <div>
            <a href="#contact">Get a free quote</a>
            <a href={`tel:${site.phoneHref}`}>
              <PhoneIcon className="size-5" />
              {site.phoneDisplay}
            </a>
          </div>
          <a href={site.googleUrl} target="_blank" rel="noopener noreferrer">
            <Stars size={15} />
            {site.rating.toFixed(1)} stars on Google
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
