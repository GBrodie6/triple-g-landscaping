import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accessibility",
  description: `How this site works with a keyboard, a screen reader, larger text and reduced motion, and how to reach ${site.name} when something does not.`,
  alternates: { canonical: "/accessibility" },
};

const PARTS: [title: string, text: string][] = [
  ["What we aim for", "Anyone should be able to read this site and ask for a quote. It is built to the Web Content Accessibility Guidelines (WCAG) 2.2, level AA, and checked with an automated tool and by hand. Nobody outside has audited it, so we do not claim that every page meets every rule."],
  ["Keyboard and screen readers", "Every link, button and form works without a mouse, and a link at the top of the home page skips to the main part. Photos have a written description."],
  ["Motion and text", "If your device is set to reduce motion, the moving scene at the top is a still picture. Text can be made larger in your browser, and pinch to zoom is never blocked."],
  ["What is not there yet", "Correcting the lawn on the aerial photo takes a mouse or a finger. You can ask for a quote without it, and we measure the lawn when we come."],
];

export default function Accessibility() {
  return (
    <main id="main" className="min-h-screen px-6 py-16 sm:px-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">Back to the home page</Link>
        <h1 className="mt-6 text-5xl font-extrabold tracking-tight sm:text-6xl">Accessibility</h1>
        <p className="mt-3">Updated January 1, 2027</p>
        {PARTS.map(([title, text]) => (
          <section key={title} className="mt-10">
            <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
            <p className="mt-3 text-lg leading-relaxed">{text}</p>
          </section>
        ))}
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Something in your way?</h2>
          <p className="mt-3 text-lg leading-relaxed">
            Call or text <a href={`tel:${site.phoneHref}`} className="whitespace-nowrap font-bold underline underline-offset-4">{site.phoneDisplay}</a> or
            email <a href={`mailto:${site.email}`} className="break-all font-bold underline underline-offset-4">{site.email}</a>. {site.owner} can take your request that way.
          </p>
        </section>
      </div>
    </main>
  );
}
