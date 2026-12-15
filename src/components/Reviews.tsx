import { site } from "@/lib/site";
import Reveal from "./Reveal";
import Stars from "./Stars";
import { QuoteMarkIcon } from "./Icons";

const featured = {
  quote:
    "We have been using them for over five years, and the level of care, consistency, and professionalism has been exceptional from day one. Our lawn is meticulously maintained with every cut, and there is always tremendous attention paid to the surrounding landscaping and property, nothing is rushed or overlooked. Owen is diligent, conscientious, respectful, trustworthy, and incredibly hardworking. He shows up when he says he will and clearly holds himself to a very high standard. His pricing is fair and reasonable given the quality and attention to detail he provides. It's remarkable considering the young entrepreneur behind Triple G Landscaping started this business at such a young age.",
  name: "Ashley M.",
  detail: "5-year customer",
};

const quotes = [
  {
    quote:
      "Owen does excellent work. He has done several snow and leaf removal jobs for me and he is clean, efficient and fairly priced. I strongly recommend Owen for your landscaping needs.",
    name: "Mark E.",
  },
  {
    quote:
      "I had a great experience with the young gentleman who ran this company, he did my lawn super well and made it look super nice. He also did a great job mulching my neighbor's lawn.",
    name: "Grayson B.",
  },
  {
    quote:
      "Owen does a great job with our lawn. We've trusted him for years and wouldn't go anywhere else.",
    name: "Michael M.",
  },
  {
    quote: "Fantastic job! 10/10 recommend Triple G Landscaping.",
    name: "Catherine K.",
  },
  {
    quote:
      "Triple G is reliable, does high quality work and flexible with meeting the needs of our landscaping. Couldn't recommend highly enough!",
    name: "Ginny M.",
  },
  {
    quote: "Always great work! And best prices around.",
    name: "Christian C.",
  },
];

export default function Reviews() {
  return (
    <section id="reviews" className="bg-stone-light py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-ink">Reviews</p>
            <h2 className="mt-3 text-[clamp(2rem,5.4vw,3.75rem)] text-moss-dark">
              What customers say.
            </h2>
          </div>

          <a
            href={site.googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lift flex items-center gap-4 rounded-2xl border border-moss/15 bg-stone px-6 py-4"
          >
            <span className="font-display text-4xl leading-none font-extrabold tracking-[-0.04em] text-moss-dark">
              {site.rating.toFixed(1)}
            </span>
            <span className="flex flex-col gap-1">
              <Stars size={16} className="text-ink" />
              <span className="text-sm text-moss/75 underline decoration-moss/30 underline-offset-4">
                Read our reviews on Google
              </span>
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Reveal>

        <Reveal delay={80} className="mt-12">
          <figure className="relative overflow-hidden rounded-3xl bg-moss-dark p-8 text-stone sm:p-14 lg:p-20">
            <div className="stripes absolute inset-y-0 right-0 w-1/3 opacity-40 [mask-image:linear-gradient(to_left,black,transparent)]" aria-hidden="true" />
            <QuoteMarkIcon className="relative w-14 text-[color:var(--accent)] sm:w-20" />
            <blockquote className="relative mt-6 max-w-5xl font-accent text-[clamp(1.35rem,2.6vw,2.35rem)] leading-[1.3] text-stone-light italic">
              <p>&ldquo;{featured.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="relative mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone/20 pt-6">
              <Stars size={16} className="text-sage-light" />
              <span className="font-display text-base font-extrabold tracking-[-0.01em] text-stone-light">
                {featured.name}
              </span>
              <span aria-hidden="true" className="h-3.5 w-px bg-stone/30" />
              <span className="text-sm text-stone/70">{featured.detail}</span>
            </figcaption>
          </figure>
        </Reveal>

        <ul className="mt-5 gap-5 sm:columns-2 lg:columns-3">
          {quotes.map((item, i) => (
            <Reveal
              key={item.name}
              as="li"
              delay={(i % 3) * 110}
              className="mb-5 break-inside-avoid rounded-2xl border border-moss/12 bg-stone p-7"
            >
              <Stars size={15} className="text-ink" />
              <blockquote className="mt-4 font-accent text-[1.35rem] leading-[1.35] text-moss-dark">
                <p>&ldquo;{item.quote}&rdquo;</p>
              </blockquote>
              <p className="mt-5 font-display text-sm font-extrabold tracking-[0.06em] text-moss/70 uppercase">
                {item.name}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
