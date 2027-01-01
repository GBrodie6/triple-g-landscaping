import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { servicePath, services } from "@/lib/services";
import { site, siteUrl } from "@/lib/site";
import MotionLayer from "@/components/motion/MotionLayer";
import "./globals.css";
import "./motion.css";
import "./page.css";

// One family. The width axis lets headings run wide and labels run narrow.
const archivo = localFont({
  src: "../fonts/archivo.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const description =
  "Owner-operated lawn care and landscaping in Madison, CT. Mowing, mulching, cleanups, tree and shrub care, aeration, landscaping, and snow removal. 5.0 stars on Google.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | Lawn Care & Landscaping in ${site.city}, ${site.state}`,
    template: `%s | ${site.name}`,
  },
  description,
  keywords: [
    "lawn care Madison CT",
    "landscaping Madison CT",
    "lawn mowing Connecticut shoreline",
    "mulching Madison CT",
    "spring and fall cleanup Madison CT",
    "leaf removal Madison CT",
    "tree and shrub pruning Madison CT",
    "lawn aeration and overseeding Madison CT",
    "landscape design and installation Madison CT",
    "snow plowing Madison CT",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: site.name,
    title: `${site.name} | Lawn Care & Landscaping in ${site.city}, ${site.state}`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | Lawn Care & Landscaping in ${site.city}, ${site.state}`,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0f0f0e",
  colorScheme: "light",
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  // schema.org has no landscaper type. This is the closest one Google knows.
  "@type": "HomeAndConstructionBusiness",
  "@id": `${siteUrl}/#business`,
  name: site.name,
  description,
  url: siteUrl,
  telephone: site.phoneDisplay,
  email: site.email,
  founder: { "@type": "Person", name: site.owner },
  foundingDate: String(site.established),
  image: `${siteUrl}/images/lawn-1.jpg`,
  logo: `${siteUrl}/images/logo-horizontal.png`,
  address: {
    "@type": "PostalAddress",
    addressLocality: site.city,
    addressRegion: site.state,
    addressCountry: "US",
  },
  areaServed: site.serviceArea.map((town) => ({
    "@type": "City",
    name: `${town}, ${site.state}`,
  })),
  // No aggregateRating here on purpose. Google does not show stars for
  // reviews a business publishes about itself, so the profile is linked
  // through sameAs instead.
  sameAs: [site.googleUrl],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "07:30",
      closes: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday"],
      opens: "08:30",
      closes: "17:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Lawn care & landscaping services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.body, url: `${siteUrl}${servicePath(s.key)}` },
    })),
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
        <MotionLayer />
        <script
          type="application/ld+json"
          // Static, build-time literal. No user input reaches this string.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
      </body>
    </html>
  );
}
