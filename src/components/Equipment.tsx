import Image from "next/image";
import PhotoReveal from "./PhotoReveal";
import Reveal from "./Reveal";

/** Short labels rather than sentences, so six of them read as a scannable set. */
const points = [
  "Owner on the job",
  "The same day, every week",
  "On time, every time",
  "Experienced team members",
  "Eco-friendly",
  "Well trusted",
];

const CLAIM =
  "We provide reliable lawn care and landscaping services to homeowners in Madison and surrounding areas.".split(" ");

export default function Equipment() {
  return (
    <section data-surface="dark" className="tg-reliable relative bg-moss-dark text-stone">
      <div className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20">
        {/* On large screens the photo holds in place while the list moves
            past it. Plain CSS sticky, so there is no scroll-jacking. */}
        <div>
          <Reveal className="lg:sticky lg:top-28">
            <PhotoReveal
              radius={24}
              className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[4/5] lg:aspect-square"
            >
              <Image
                src="/images/lawn-tractor.jpg"
                alt="Triple G Landscaping's commercial zero-turn mower parked on a freshly cut lawn in Madison, CT"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="graded object-cover"
                style={{ objectPosition: "50% 48%" }}
              />
            </PhotoReveal>
          </Reveal>
        </div>

        <div className="lg:py-10">
          <Reveal>
            {/* The section runs without a display headline, so the label
                carries the heading semantics. */}
            <h2 className="tg-title text-stone-light">
              Reliability
            </h2>
            <p className="tg-read mt-6 font-display text-[clamp(1.6rem,2.9vw,2.4rem)] leading-[1.15] font-extrabold tracking-[-0.02em]">
              {CLAIM.map((w, i) => (
                <span key={i} style={{ "--i": i / CLAIM.length } as React.CSSProperties}>
                  {w}{" "}
                </span>
              ))}
            </p>
          </Reveal>

          <ul className="tg-points mt-12 border-t border-stone/15">
            {points.map((point, i) => (
              <Reveal
                key={point}
                as="li"
                delay={i * 60}
                className="tick-draw flex items-center gap-5 border-b border-stone/15 py-6 font-display text-xl font-extrabold tracking-[-0.02em] text-stone-light sm:text-2xl"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-stone/25">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ color: "var(--accent)" }}
                  >
                    <path d="M4.5 12.5l5 5 10-11" />
                  </svg>
                </span>
                {point}
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
