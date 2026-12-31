import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen flex-col items-start justify-center gap-5 px-6 sm:px-16">
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">That page isn&apos;t here.</h1>
      <p className="max-w-md text-lg">Everything about {site.name} is on one page: services, photos, reviews, and how to get a quote.</p>
      {/* A plain link: this page can be reached from a broken state. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="inline-flex min-h-12 items-center rounded-full bg-moss-dark px-6 font-bold text-white">Go to the home page</a>
    </main>
  );
}
