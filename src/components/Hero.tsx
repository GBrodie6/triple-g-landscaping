import { getImageProps } from "next/image";
import { site } from "@/lib/site";
import type { Season } from "@/lib/season";
import { previews } from "./mow/previews";
import { WIDE } from "./mow/scroll";
import MowHero from "./MowHero";
import SeasonHero from "./SeasonHero";
import Stars from "./Stars";
import { PhoneIcon } from "./Icons";

const lines = ["Triple G", "Landscaping"];

/** The lawn photo at 60 pixels wide. It is in the page itself, so the yard and the
    house are there from the first frame, and sharpen when the photo arrives. */
const tiny =
  "data:image/webp;base64,UklGRuIEAABXRUJQVlA4WAoAAAAQAAAAOwAASwAAQUxQSEwBAAABkENtm2k73/xzjere2LatKlVqO2lvKle2bXe2VdnsbNvcM/N/weG6VapExATgX7UxSYmRGGJgxaRFMpCsEQAWIgIYAAKTAmMzBMgA8owViWWtEaB6TnUYAM2y0bFhMSxSLBZd5t5fgcQrLf16810flEwdcvbWMUZH6kAykjEZ5ZfMrAEMfUzeHbS9ljGASPfRJ48e5t8HPzHypCqvzb0yxGQmJjhEvjiyhnThM/m8EEYysYgkvQYN/Dt4UkluQOIGPd5EEUkfSDq/JzvDAl0uO+c9//ZKZczgw4djw42JJTYzo+g7leo9SapnNwC1OjgqU6s8BYkhANDphSrjqw5s23rKhX10THFwDytmiGRYQYPN6xc8/MaEVfmBpDLljmMgAND1OlOpDIFp1PBpfFb1kmGnPzDyTpOiMu3XP5FkYGlUTzrvlaU0KP8LE1ZQOCBwAwAAUBMAnQEqPABMAD7pWqZOqSSjIizb/AEgHQlAGTyxmSq0wDeK7PHa4+cmY10c7SisKUITFDWw4aKx14nt6La+P/8bSwbxb9+Oy1rYl0A4wBj9S5GvPtWCEIpqEnGt4sp/t8DHfzv2UmMAnc22DuckPrB7mKaimwEAGTgtqGf49S1mGJ/0uDj38wGPDyPf8kCrLVnTE1nJDqqNP4xzOd4hYGpdXAD+/klUGy1xEnPoQr2PVm/R2Bl/Vu9Bx3K9HNlEg3OHVn9E/xJXlrsKQ94S6QN49VkLQtnRdRocobQqeQqGv/jcEa13Fs00BT3iFGOMcWiBK/BlL8LSemxn0NIamkwX1kgRivobylAG7u+m/ofjSsJbwqGP/pQbYktt1xEdPSsr93Z/h8Nu/4WHQTJvX7EcsYur8p/7E80KR7DzkOLqqWJ8zYoq/dmTnTEI4Md9N3XI5s3L2wS9k1dCmAUbdJ1NAOzRXFM2cJh0tF2UBVwGS7g8icKXUYlcIzi0+9CADYsDpHbB3owiLyQPQTzO3E9x4rtbS5Flf42eh8BQ8IIeyF9I0KFrXfD4zsfbdNbVZW0F11cxDmrSI3qY16tzo+nUMXUTAWrAcyylW+qXig6TssUI+LbuHF1dndSolzFk+j+2nwlC169yTw9pQ74AX0sEqkDuKnzNwF9U0Gf0IXdaC9iXism9uslBgIbM5/2fI9i+iwM5emgyBXT5CAMkxB5TygU9g19teIcjS+ABaJdvcrgA46UlsNErfoCBk2pq3Bo8HF1jkHKaspWCXc10WxHog1/viN1a0Y7ra0M+YYH3i/Ls/DGDPqFkmZxQbQx/a7+0ovnRU4UgVleATmXe4O7PiiLnXBE8/4eTPWNS/YiYyyMcmMK6sX4ENNUtNmQJN0lgVvtPvUbXKxocztx5fyRSlXx7E83y+UifQKRjS6R4cmwrXOw54EoJ/u8h9Cy9oSRzKuNcJheTQ6Nv5HUTPUDl7zZ46gkcROF/OKVMX2jH/dsYsWjsAXpwAYtMjqWSEQvdoXMNqQxejA2kVM/558Bw31WMIBsXG0Rp2yD6rJIRXVdcNuhv/PRcc2iShvWoCn+IAQ/HQNodhYo5QJAV9OzMC2D4BnmMxUvHZh83DJ9aAsch+bJmoeupjBGCNwG8RXkPhprk9SzxsVPI6AAAAA==";

/** The same photo with more yard on both sides, for screens wider than they are tall. */
const tinyWide =
  "data:image/webp;base64,UklGRuQEAABXRUJQVlA4WAoAAAAQAAAARwAAOAAAQUxQSHABAAABkEPbtqk9+5wX2+5s2+psq7XRplKVkTqVbdu2bdvOPWcXn/4/9oiICcAvQUkjiTIkISoARERjJFKVJFRVRSOoQgSSnGZQKACJYlQVQKSKWIkQVyRGRZBkBkCQcoQMLQYicZ7ihQDkKZq3JmKHb9nUFCKIW3rWhnkF6w0Yv2L2+Vn5kDGSRCKlR1REmUXkoCHZRTOUKN/lyvOb7QfPWfToFrXM9KO7SN7YVgqq6Lb24EWSt+/SSXLfnolILIIjfLXlGu29c5Ri0qOPn5gkepK0EMhdGaMow0KSIQTSGYIZebljXggA0YyYEt6TDKS9KImCJ2k0N6eZGwe8/RACSf/ICYhanArBSLozrgWytWYQzQAg4ymaByONN6tUnEOjk6Qz9jaN8T9xAFqdpDPFjzYVmQAUXL5iz1tnwuDvaEzRmdD93bQZ91Nzf9EQuUr2O8uUnSk6091pS66/J0MISbkzPf2TpQWdJIPxK+jBnP+/DlZQOCBOAwAAUBIAnQEqSAA5AD7tZKpPqaUjoizZ+qkwHYlAGQC5gSq0wDea59G2sK4n9DrjYKRQD19IoscVLKHR9e68oCvtVX2jN4BFjbdqSX7W7EAOnbhjFVrzLFUPgCMuoeDwy10EFcExwHEzm6Vg3BpjDJwNtgsRgAl+GIP8zC03VSx3sStXT00/7E72bmVSFJYJr2v7zWrCrZ31FEZ110AA/vd4DcMvxGVG/LUiYmYJFP3GMKWDdWmKNI5TTBER+7PN8QZK/Jb8dkvUW52GDroOTNstjf9Vc93qQ/LrXbx0GMpJgEUUidwrP73YtaDAjqBLja9I1FZVA7ocYCUlPnH+BjF+s2wAWDfwL51laZ6/AeMcl3bFLDkACoQivQFNKRoF1PzlMc3YaYry62sB4lHc7RKxIBvpnl51oM5b3mMfgr2xNjjnsJmLj6RGRP/33t+n0PZ7mEJQhjTfz88LN4jh58u8AMD8h5ke2E4NLneQ9u07MSWj9O3gXvnO/qX6Dkw5RdDrD7F7U7KB+c7zdUlL6TimvR/qeV5j4JeN9Q776DkCU/Ps7ILqC2Swx7Ao7wbn4vpJBhU+V14Tav8F3WDmAV0JlBO2V274WNO03sMvlN9bTn1hoBbAhcEXfqwbWfC1FnJ+2Wk7eiTmkQ4hTk++TzcjQBYFUe6aXbq4r8CgHEFjLJD530SkJzzjJAIqaw29eHB3a/6oGWWGO07j3thO97g/ktetxHcuxhDv5AH9Fqf28wm8YdFaWa2z4VWJr+gbBzkVYqLNj0/8gcJGewYkxULfPK13Ve31M8cJ4RElYnKDj+T8TtXqPUM20raoUG38Cinj7Cwa/DuidB7kCpuRJXYWp/PIV0PJHQBtNupBwaDEs9wVfaucZN++OMLmIZfVMRsCm7SMVrXPMvaEZJ0yZaJFHiI8ruNoBtec3qoQgymxbaEflVS/Vt1e0diWuZ82yxvMb6FcuH+1UqhNW91vkKop9E1MDqhX/fj0jgjAEO2dIa2F5LeuWd4JcAjIGRQ0tbuHGNHR3n/c64OqfzaPAovznCQH71U2VWbfygzH+mnwsGWfenYK9FpyHxdCCE19CvMV5LnGmFPdpcEhhuRqmJMRfUKHa6junbCiCbMZ9AAA";

/** What the yard looks like in the picture, for people who cannot see it. */
const alt: Record<Season, string> = {
  summer: "Striped front lawn mowed by Triple G Landscaping in Madison, CT",
  fall: "The same front lawn in Madison, CT in fall, with orange trees and leaves coming down",
  winter: "The same front lawn in Madison, CT under snow on a winter evening",
  spring: "The same front lawn in Madison, CT in spring",
};

/** The opening follows the time of year: mowing in summer, and the job of the season otherwise. */
export default function Hero({ season }: { season: Season }) {
  const name = season === "summer" ? "lawn-cut" : `yard-${season}`;
  const { props: wide } = getImageProps({
    src: `/images/hero/${name}-wide.webp`,
    alt: "",
    width: 2400,
    height: 1900,
    sizes: "max(100vw, 122vh)",
    quality: 82,
  });
  const { props: tall } = getImageProps({
    src: `/images/hero/${name}.webp`,
    alt: "",
    width: 1500,
    height: 1900,
    sizes: "95vh",
    quality: 82,
    loading: "eager",
    fetchPriority: "high",
  });
  return (
    <section id="top" data-surface="dark" data-season={season} className="mow">
      <div className="mow-pin">
        {/* The name stands in the sky, behind the trees. */}
        <h1 className="mow-word" aria-label={site.name}>
          {lines.map((line, n) => (
            <span key={line} aria-hidden="true">
              {[...line].map((c, i) => (
                <i key={i} style={{ "--c": i + n * 8 } as React.CSSProperties}>
                  {c === " " ? "\u00a0" : c}
                </i>
              ))}
            </span>
          ))}
        </h1>
        <div className="mow-scene" style={{ "--tiny": `url(${previews[name] ?? tiny})`, "--tiny-wide": `url(${previews[`${name}-wide`] ?? tinyWide})` } as React.CSSProperties}>
          <picture>
            <source media={WIDE} srcSet={wide.srcSet} sizes={wide.sizes} width={2400} height={1900} />
            <img {...tall} alt={alt[season]} />
          </picture>
          {season === "summer" && <MowHero />}
        </div>
        {season !== "summer" && <SeasonHero season={season} />}
        <div className="mow-dock">
          <p>
            Weekly mowing, mulching, cleanups and snow removal in {site.city} and the
            Connecticut shoreline.
          </p>
          <div>
            <a href="#contact">Get a free quote</a>
            <a href={`tel:${site.phoneHref}`}>
              <PhoneIcon className="size-5" />
              {site.phoneDisplay}
            </a>
          </div>
          <a href={site.googleUrl} target="_blank" rel="noopener noreferrer">
            <Stars size={15} />
            {site.rating.toFixed(1)} stars on Google
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
