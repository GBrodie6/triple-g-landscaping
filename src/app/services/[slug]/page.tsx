import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import PhotoReveal from "@/components/PhotoReveal";
import { PhoneIcon } from "@/components/Icons";
import { serviceByKey, servicePath, services } from "@/lib/services";
import { site, siteUrl } from "@/lib/site";
import "./service.css";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => services.find((s) => s.page.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.page.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).slug);
  if (!s) return {};
  const title = `${s.page.heading} in ${site.city}, ${site.state}`;
  return {
    title,
    description: s.page.description,
    alternates: { canonical: servicePath(s.key) },
    openGraph: { title, description: s.page.description, url: servicePath(s.key), siteName: site.name, type: "website", images: [{ url: s.image.src, alt: s.image.alt }] },
    twitter: { card: "summary_large_image", title, description: s.page.description, images: [s.image.src] },
  };
}

const towns = `${site.serviceArea.slice(1, -1).join(", ")} and ${site.serviceArea.at(-1)}`;

/** One job on a page of its own: what it covers, when to do it, and common questions. */
export default async function ServicePage({ params }: Props) {
  const s = find((await params).slug);
  if (!s) notFound();
  const { page } = s;
  const url = `${siteUrl}${servicePath(s.key)}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${page.heading} in ${site.city}, ${site.state}`,
        serviceType: page.search,
        description: page.description,
        url,
        image: `${siteUrl}${s.image.src}`,
        provider: { "@id": `${siteUrl}/#business` },
        areaServed: site.serviceArea.map((t) => ({ "@type": "City", name: `${t}, ${site.state}` })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: s.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: page.questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <>
      <header className="job-bar">
        <Link href="/" aria-label={`${site.name}, home page`}>
          <Image src="/images/logo-horizontal.png" alt="" width={900} height={390} className="h-12 w-auto" priority />
        </Link>
        <nav aria-label="Main">
          <Link href="/#services">All services</Link>
          <Link href="/#gallery">Our work</Link>
          <Link href="/#reviews">Reviews</Link>
        </nav>
        <a href={`tel:${site.phoneHref}`} className="job-call"><PhoneIcon className="size-4" />{site.phoneDisplay}</a>
      </header>

      <main id="main" className="job">
        <section className="job-top container-x">
          <div>
            <h1>{page.heading} <span>in {site.city}, {site.state}</span></h1>
            <p>{page.intro}</p>
            <div className="job-do">
              <Link href={`/?service=${s.key}#quote`}>Get a free quote</Link>
              {s.key === "mowing" || s.key === "aeration" ? <Link href="/estimate">Measure my lawn</Link> : <a href={`sms:${site.phoneHref}`}>Text {site.owner}</a>}
            </div>
          </div>
          <PhotoReveal radius={28} className="job-photo">
            <Image src={s.image.src} alt={s.image.alt} fill priority sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" style={{ objectPosition: s.focus }} />
          </PhotoReveal>
        </section>

        <section className="job-covers container-x" aria-labelledby="covers">
          <h2 id="covers">What it covers</h2>
          <ul>{page.covers.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>

        <section className="job-advice container-x">
          {page.advice.map((a) => (
            <div key={a.title}>
              <h2>{a.title}</h2>
              <p>{a.text}</p>
            </div>
          ))}
        </section>

        <section className="job-photos container-x" data-count={page.photos.length}>
          {page.photos.map((p) => (
            <PhotoReveal key={p.src} radius={24} className="job-photo">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </PhotoReveal>
          ))}
        </section>

        <section className="job-ask container-x" aria-labelledby="ask">
          <h2 id="ask">Common questions</h2>
          <div>
            {page.questions.map(({ q, a }) => (
              <details key={q} name="ask">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="job-next" aria-labelledby="next">
          <div className="container-x">
            <h2 id="next">Where we work</h2>
            <p>
              {site.name} is based in {site.city} and also works in {towns}. {site.owner} has run it since {site.established}, and it
              has <a href={site.googleUrl} target="_blank" rel="noopener noreferrer">{site.rating.toFixed(1)} stars on Google</a>.
            </p>
            <ul>
              {page.next.map((n) => (
                <li key={n.to}>
                  <Link href={servicePath(n.to)}>
                    <span>{serviceByKey(n.to).title}</span>
                    {n.words}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="job-do">
              <Link href={`/?service=${s.key}#quote`}>Get a free quote</Link>
              <a href={`tel:${site.phoneHref}`}>Call {site.owner}</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      {/* Words from this repo only. No user input reaches this string. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
    </>
  );
}
