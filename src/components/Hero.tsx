import Image from "next/image";
import { site } from "@/lib/site";
import MowHero from "./MowHero";
import Stars from "./Stars";
import { PhoneIcon } from "./Icons";

const lines = ["Triple G", "Landscaping"];

/** The lawn photo at 60 pixels wide. It is in the page itself, so the yard and the
    house are there from the first frame, and sharpen when the photo arrives. */
const tiny =
  "data:image/webp;base64,UklGRuIEAABXRUJQVlA4WAoAAAAQAAAAOwAASwAAQUxQSEwBAAABkENtm2k73/xzjere2LatKlVqO2lvKle2bXe2VdnsbNvcM/N/weG6VapExATgX7UxSYmRGGJgxaRFMpCsEQAWIgIYAAKTAmMzBMgA8owViWWtEaB6TnUYAM2y0bFhMSxSLBZd5t5fgcQrLf16810flEwdcvbWMUZH6kAykjEZ5ZfMrAEMfUzeHbS9ljGASPfRJ48e5t8HPzHypCqvzb0yxGQmJjhEvjiyhnThM/m8EEYysYgkvQYN/Dt4UkluQOIGPd5EEUkfSDq/JzvDAl0uO+c9//ZKZczgw4djw42JJTYzo+g7leo9SapnNwC1OjgqU6s8BYkhANDphSrjqw5s23rKhX10THFwDytmiGRYQYPN6xc8/MaEVfmBpDLljmMgAND1OlOpDIFp1PBpfFb1kmGnPzDyTpOiMu3XP5FkYGlUTzrvlaU0KP8LE1ZQOCBwAwAAUBMAnQEqPABMAD7pWqZOqSSjIizb/AEgHQlAGTyxmSq0wDeK7PHa4+cmY10c7SisKUITFDWw4aKx14nt6La+P/8bSwbxb9+Oy1rYl0A4wBj9S5GvPtWCEIpqEnGt4sp/t8DHfzv2UmMAnc22DuckPrB7mKaimwEAGTgtqGf49S1mGJ/0uDj38wGPDyPf8kCrLVnTE1nJDqqNP4xzOd4hYGpdXAD+/klUGy1xEnPoQr2PVm/R2Bl/Vu9Bx3K9HNlEg3OHVn9E/xJXlrsKQ94S6QN49VkLQtnRdRocobQqeQqGv/jcEa13Fs00BT3iFGOMcWiBK/BlL8LSemxn0NIamkwX1kgRivobylAG7u+m/ofjSsJbwqGP/pQbYktt1xEdPSsr93Z/h8Nu/4WHQTJvX7EcsYur8p/7E80KR7DzkOLqqWJ8zYoq/dmTnTEI4Md9N3XI5s3L2wS9k1dCmAUbdJ1NAOzRXFM2cJh0tF2UBVwGS7g8icKXUYlcIzi0+9CADYsDpHbB3owiLyQPQTzO3E9x4rtbS5Flf42eh8BQ8IIeyF9I0KFrXfD4zsfbdNbVZW0F11cxDmrSI3qY16tzo+nUMXUTAWrAcyylW+qXig6TssUI+LbuHF1dndSolzFk+j+2nwlC169yTw9pQ74AX0sEqkDuKnzNwF9U0Gf0IXdaC9iXism9uslBgIbM5/2fI9i+iwM5emgyBXT5CAMkxB5TygU9g19teIcjS+ABaJdvcrgA46UlsNErfoCBk2pq3Bo8HF1jkHKaspWCXc10WxHog1/viN1a0Y7ra0M+YYH3i/Ls/DGDPqFkmZxQbQx/a7+0ovnRU4UgVleATmXe4O7PiiLnXBE8/4eTPWNS/YiYyyMcmMK6sX4ENNUtNmQJN0lgVvtPvUbXKxocztx5fyRSlXx7E83y+UifQKRjS6R4cmwrXOw54EoJ/u8h9Cy9oSRzKuNcJheTQ6Nv5HUTPUDl7zZ46gkcROF/OKVMX2jH/dsYsWjsAXpwAYtMjqWSEQvdoXMNqQxejA2kVM/558Bw31WMIBsXG0Rp2yD6rJIRXVdcNuhv/PRcc2iShvWoCn+IAQ/HQNodhYo5QJAV9OzMC2D4BnmMxUvHZh83DJ9aAsch+bJmoeupjBGCNwG8RXkPhprk9SzxsVPI6AAAAA==";

export default function Hero() {
  return (
    <section id="top" data-surface="dark" className="mow">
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
        <div className="mow-scene" style={{ "--tiny": `url(${tiny})` } as React.CSSProperties}>
          <Image
            src="/images/hero/lawn-cut.webp"
            alt="Striped front lawn mowed by Triple G Landscaping in Madison, CT"
            width={1500}
            height={1900}
            priority
            sizes="(max-aspect-ratio: 1/1) 95vh, 100vw"
            quality={82}
          />
          <MowHero />
        </div>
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
