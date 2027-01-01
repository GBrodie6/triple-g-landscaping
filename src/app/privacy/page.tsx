import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${site.name} does with the details you send.`,
  alternates: { canonical: "/privacy" },
};

const PARTS: [title: string, text: string][] = [
  ["What this site collects", "Nothing by itself. There are no accounts, no visit counting, no ads, and no tracking cookies."],
  ["When you ask for a quote", `The quote form opens a text or an email in your own app, already filled in with what you typed. Nothing is sent until you press send there. It goes to ${site.owner} at ${site.name}. The same goes for calls and texts to the number on this site.`],
  ["When you measure your lawn", `The address you type goes from your browser to the State of Connecticut's public parcel map to find your lot, and the aerial photo comes from the University of Connecticut, or the U.S. Geological Survey if that one is down. They see your IP address, as any site does. The measuring happens on your own device. We do not see or keep any of it unless you send it to ${site.owner}.`],
  ["What we do with it", "We use your name, address, and contact details to answer you, price the job, and do the work. We do not sell them or share them for advertising."],
  ["Who else is involved", "Vercel hosts this site and its servers see your IP address to send you the page. Links to Google open Google, which has its own privacy policy."],
  ["Children", "This site is for homeowners and is not directed at children under 13. We do not knowingly collect anything from them."],
];

export default function Privacy() {
  return (
    <main id="main" className="min-h-screen px-6 py-16 sm:px-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">Back to the home page</Link>
        <h1 className="mt-6 text-5xl font-extrabold tracking-tight sm:text-6xl">Privacy</h1>
        <p className="mt-3">Updated January 1, 2027</p>
        {PARTS.map(([title, text]) => (
          <section key={title} className="mt-10">
            <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
            <p className="mt-3 text-lg leading-relaxed">{text}</p>
          </section>
        ))}
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Ask us to delete it</h2>
          <p className="mt-3 text-lg leading-relaxed">
            Email <a href={`mailto:${site.email}`} className="break-all font-bold underline underline-offset-4">{site.email}</a> or
            call <a href={`tel:${site.phoneHref}`} className="whitespace-nowrap font-bold underline underline-offset-4">{site.phoneDisplay}</a> and
            we will delete your messages and details, apart from records we have to keep for taxes.
          </p>
        </section>
      </div>
    </main>
  );
}
