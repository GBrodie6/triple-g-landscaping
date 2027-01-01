import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import { PhoneIcon } from "@/components/Icons";
import LawnScan from "@/components/scan/LawnScan";
import { site } from "@/lib/site";
import "../services/[slug]/service.css";

const title = `Measure Your Lawn in ${site.city}, ${site.state}`;
const description = `Type your address to see your lawn from above and get its size in square feet, then send it to ${site.owner} for a free quote. ${site.serviceArea.join(", ")}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/estimate" },
  openGraph: { title, description, url: "/estimate", siteName: site.name, type: "website" },
};

export default function Estimate() {
  return (
    <>
      <header className="job-bar">
        <Link href="/" aria-label={`${site.name}, home page`}>
          <Image src="/images/logo-horizontal.png" alt="" width={900} height={390} className="h-12 w-auto" priority />
        </Link>
        <nav aria-label="Main">
          <Link href="/#services">Services</Link>
          <Link href="/#gallery">Our work</Link>
          <Link href="/#reviews">Reviews</Link>
        </nav>
        <a href={`tel:${site.phoneHref}`} className="job-call"><PhoneIcon className="size-4" />{site.phoneDisplay}</a>
      </header>
      <main id="main" className="job tg-measure !bg-[#c4e59a] pb-20 pt-10 !text-night sm:pb-24">
        <div className="container-x">
          <LawnScan>
          <h1 className="tg-title">Measure your lawn</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Type your address and see your yard from above. We measure the grass and put the size in a message to {site.owner}, so he can give you a free quote.
          </p>
          </LawnScan>
        </div>
      </main>
      <Footer />
    </>
  );
}
