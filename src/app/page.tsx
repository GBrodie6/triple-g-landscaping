import Contact from "@/components/Contact";
import Equipment from "@/components/Equipment";
import Footer from "@/components/Footer";
import Gallery from "@/components/Gallery";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MobileCallBar from "@/components/MobileCallBar";
import Reviews from "@/components/Reviews";
import Measure from "@/components/Measure";
import Services from "@/components/Services";
import { getSeason, seasons } from "@/lib/season";

/** Rebuilt hourly so the season theme follows the calendar. */
export const revalidate = 3600;

export default function Home() {
  const season = getSeason();

  return (
    <div
      data-season={season}
      style={{ "--accent": seasons[season].accent } as React.CSSProperties}
    >
      <Header />
      <main id="main">
        <Hero season={season} />
        <Services season={season} />
        <Measure />
        <Equipment />
        <Gallery />
        <Reviews />
        <Contact season={season} />
      </main>
      <Footer />
      <MobileCallBar />
    </div>
  );
}
