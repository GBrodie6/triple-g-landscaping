import Image from "next/image";
import Link from "next/link";
import { servicePath, services } from "@/lib/services";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer data-surface="dark" className="bg-night pb-28 text-stone/70 md:pb-14">
      <div className="container-x pt-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <Image
              src="/images/logo-horizontal-light.png"
              alt=""
              width={900}
              height={390}
              className="h-14 w-auto"
            />
            <p className="mt-4 text-sm leading-relaxed">
              Owner-operated lawn care and landscaping on the Connecticut shoreline
              since {site.established}.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-sage-light">
              Contact
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`tel:${site.phoneHref}`}
                  className="text-stone-light transition-colors hover:text-sage-light"
                >
                  {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="break-all transition-colors hover:text-sage-light"
                >
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={`sms:${site.phoneHref}`}
                  className="transition-colors hover:text-sage-light"
                >
                  Text for a quote
                </a>
              </li>
            </ul>
          </div>

          <nav aria-labelledby="foot-services">
            <h2 id="foot-services" className="font-display text-base font-bold text-sage-light">
              Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/estimate" className="text-stone-light transition-colors hover:text-sage-light">
                  Measure your lawn
                </Link>
              </li>
              {services.map((s) => (
                <li key={s.key}>
                  <Link href={servicePath(s.key)} className="transition-colors hover:text-sage-light">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-base font-bold text-sage-light">
              Service area
            </h2>
            <p className="mt-4 text-sm leading-relaxed">
              {site.serviceArea.join(", ")}, and nearby shoreline towns.
            </p>
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-sage-light">
              Hours
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {site.hours.map((row) => (
                <li key={row.days}>
                  <span className="block text-stone-light">{row.days}</span>
                  <span>{row.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-stone/15 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. All rights reserved.{" "}
            <Link href="/privacy" className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-sage-light">Privacy</Link>{" "}
            <Link href="/accessibility" className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-sage-light">Accessibility</Link>
          </p>
          <p>
            {site.city}, {site.state},{" "}
            <a href={site.googleUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-sage-light hover:underline">
              {site.rating.toFixed(1)} stars on Google
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
