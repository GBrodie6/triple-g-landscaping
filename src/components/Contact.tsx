import { site } from "@/lib/site";
import type { Season } from "@/lib/season";
import QuoteForm from "./QuoteForm";
import Reveal from "./Reveal";
import Stars from "./Stars";
import { ClockIcon, MailIcon, MessageIcon, PhoneIcon, PinIcon } from "./Icons";

/** Labels on the dark moss background. */
const darkLabelClass =
  "font-display text-sm font-bold text-sage-light";

export default function Contact({ season }: { season: Season }) {
  return (
    <section
      id="contact"
      data-surface="dark"
      className="tg-contact bg-moss-dark py-20 text-stone sm:py-28"
    >
      <div className="container-x">
        <Reveal className="max-w-2xl lg:max-w-none">
          <h2 className="tg-title text-stone-light">
            Get a free quote
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-stone/75">
            The fastest way is to call or text. Say where you are and what you want
            done.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <Reveal>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={`tel:${site.phoneHref}`}
                className="lift flex flex-1 items-center justify-center gap-3 rounded-2xl bg-sage-light px-6 py-5 font-display text-lg font-extrabold tracking-[-0.02em] text-night transition-colors hover:bg-sage"
              >
                <PhoneIcon className="size-5" />
                Call {site.phoneDisplay}
              </a>
              <a
                href={`sms:${site.phoneHref}`}
                className="lift flex flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-sage/50 px-6 py-5 font-display text-lg font-extrabold tracking-[-0.02em] text-stone-light transition-colors hover:border-sage hover:bg-sage/10"
              >
                <MessageIcon className="size-5" />
                Text us
              </a>
            </div>

            <div className="mt-8 space-y-7">
              <div className="flex gap-4">
                <MailIcon className="mt-0.5 size-5 shrink-0 text-sage-light" />
                <div>
                  <h3 className={darkLabelClass}>Email</h3>
                  <div className="mt-1.5">
                    <a
                      href={`mailto:${site.email}`}
                      className="text-lg break-all text-stone-light underline decoration-sage/50 underline-offset-4 transition-colors hover:decoration-sage"
                    >
                      {site.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <PinIcon className="mt-0.5 size-5 shrink-0 text-sage-light" />
                <div>
                  <h3 className={darkLabelClass}>Service area</h3>
                  <div className="mt-1.5 leading-relaxed text-stone/80">
                    {site.city}, {site.state} and nearby shoreline towns:{" "}
                    {site.serviceArea
                      .filter((town) => town !== site.city)
                      .join(", ")}
                    .
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <ClockIcon className="mt-0.5 size-5 shrink-0 text-sage-light" />
                <div>
                  <h3 className={darkLabelClass}>Hours</h3>
                  <div className="mt-1.5 space-y-1 text-stone/80">
                    {site.hours.map((row) => (
                      <span key={row.days} className="flex flex-wrap gap-x-2">
                        <span className="font-semibold text-stone-light">
                          {row.days}
                        </span>
                        <span>{row.time}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-stone/15 pt-6 text-sm text-stone/75">
              <Stars size={15} className="text-sage-light" />
              <span className="font-display font-extrabold text-stone-light">
                {site.rating.toFixed(1)} stars on Google
              </span>
              <span aria-hidden="true" className="h-3.5 w-px bg-stone/30" />
              <span>Serving the shoreline since {site.established}</span>
            </p>
          </Reveal>

          <Reveal delay={120}>
            <QuoteForm season={season} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
