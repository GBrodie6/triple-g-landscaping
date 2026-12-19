import Reveal from "./Reveal";
import GalleryTrack, { type Photo } from "./GalleryTrack";

const photos: Photo[] = [
  {
    src: "/images/lawn-5.jpg",
    alt: "Wide lawn with sharp alternating mowing stripes in front of autumn trees in Madison, CT",
    caption: "Fresh stripes, Madison, CT",
    focus: "50% 55%",
  },
  {
    src: "/images/mulch-1.jpg",
    alt: "Freshly mulched bed planted with ornamental grasses curving around the side of a Connecticut home",
    caption: "New mulch bed on a side yard",
    focus: "50% 52%",
  },
  {
    src: "/images/bagger-1.jpg",
    alt: "Zero-turn mower with a leaf bagger parked on a mowed lawn during a fall cleanup in Madison, CT",
    caption: "Fall leaf pickup with the bagger",
    focus: "50% 50%",
  },
  {
    src: "/images/flowerbed-3.jpg",
    alt: "Trimmed shrubs and fresh mulch edged against a brick patio beside a Connecticut home",
    caption: "Beds edged to the patio line",
    focus: "50% 50%",
  },
  {
    src: "/images/snow-1.jpg",
    alt: "Residential driveway plowed down to the pavement between snowbanks after a winter storm in Madison, CT",
    caption: "Driveway cleared after a storm",
    focus: "50% 45%",
  },
  {
    src: "/images/flowerbed-6.jpg",
    alt: "Wheelbarrow beside a newly mulched flower bed with pink azaleas in bloom",
    caption: "Beds mulched and replanted for spring",
    focus: "50% 45%",
  },
  {
    src: "/images/flowerbed-1.jpg",
    alt: "Brick walkway curving past mulched beds of lavender and shrubs at the front of a shoreline Connecticut home",
    caption: "Front beds along a brick walkway",
    focus: "50% 55%",
  },
  {
    src: "/images/mulch-2.jpg",
    alt: "Mulched roadside bed behind a fieldstone wall with the Triple G Landscaping sign at the curb",
    caption: "Roadside bed edged to the stone wall",
    focus: "50% 50%",
  },
  {
    src: "/images/wall-1.jpg",
    alt: "Winding fieldstone border around a wooded mulch bed with a stacked log pile in Madison, CT",
    caption: "Stone-bordered bed in the woods",
    focus: "50% 45%",
  },
  {
    src: "/images/flowerbed-4.jpg",
    alt: "Fresh mulch and clipped boxwoods with pink petunias along a paver retaining wall",
    caption: "Petunias and fresh mulch by the wall",
    focus: "50% 52%",
  },
];

export default function Gallery() {
  return (
    <section id="gallery" className="overflow-hidden bg-stone py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="max-w-3xl">
          <p className="eyebrow text-ink">Our work</p>
          <h2 className="mt-3 text-[clamp(2rem,5.4vw,3.75rem)] text-moss-dark">
            Recent work around Madison and the shoreline.
          </h2>
        </Reveal>
      </div>

      <GalleryTrack photos={photos} />
    </section>
  );
}
