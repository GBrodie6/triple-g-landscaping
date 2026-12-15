import { site } from "@/lib/site";

/**
 * The towns we serve, running across the page. Pauses on hover, and under
 * reduced motion it becomes a plain wrapped list.
 */
export default function TownMarquee() {
  const towns = site.serviceArea;

  const row = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
      {towns.map((town) => (
        <li
          key={town}
          className="flex items-center gap-8 pr-8 font-display text-[clamp(2rem,6vw,4.5rem)] font-black tracking-[-0.03em] text-stone-light uppercase [font-stretch:125%]"
        >
          {town}
          <span
            className="inline-block size-3 rotate-45 sm:size-4"
            style={{ background: "var(--accent)" }}
            aria-hidden="true"
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      data-surface="dark"
      aria-labelledby="towns-heading"
      className="marquee overflow-hidden bg-night py-10 sm:py-14"
    >
      <h2 id="towns-heading" className="container-x eyebrow mb-6 text-stone/60">
        Towns we serve
      </h2>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
