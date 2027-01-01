import type { ServiceKey } from "./season";

type Page = {
  slug: string;
  /** What people call the job when they look for someone to do it. */
  search: string;
  /** Page heading, before "in Madison, CT". */
  heading: string;
  description: string;
  intro: string;
  /** What the job covers. Only work Triple G already lists. */
  covers: string[];
  /** General advice for this part of Connecticut, not a claim about Triple G. */
  advice: { title: string; text: string }[];
  questions: { q: string; a: string }[];
  /** Two more photos of this kind of job. */
  photos: { src: string; alt: string }[];
  /** Links to related pages, each worded for where it leads. */
  next: { to: ServiceKey; words: string }[];
};

export type Service = {
  key: ServiceKey;
  title: string;
  body: string;
  image: { src: string; alt: string };
  focus: string;
  page: Page;
};

const PRICE = "It depends on the size of the property and what it needs. Quotes are free: send a few details or photos, or call, and Owen will give you a price.";

export const services: Service[] = [
  {
    key: "mowing",
    title: "Weekly Mowing",
    body: "Clean cut, same day every week.",
    image: { src: "/images/mow-1.jpg", alt: "Red walk-behind mower cutting fresh stripes into a lawn at dusk in Madison, CT" },
    focus: "50% 62%",
    page: {
      slug: "lawn-mowing",
      search: "lawn mowing service",
      heading: "Lawn mowing",
      description: "Weekly lawn mowing in Madison, CT and nearby shoreline towns. A clean cut on the same day every week from an owner-operated crew. Free quotes.",
      intro: "Your lawn gets cut on the same day every week through the growing season, so it never gets away from you and always looks looked after.",
      covers: ["Weekly mowing through the growing season", "The same day each week", "Residential lawns in Madison and nearby towns", "Beds, shrubs and cleanups if you want them too"],
      advice: [
        { title: "How short to cut", text: "Lawns here are mostly cool-season grass, which does best at about three inches or a little taller. Longer grass shades its own roots, so it holds up better in July and crowds out weeds." },
        { title: "How often", text: "Once a week suits most lawns from late April into October. A good rule is to never take off more than a third of the blade in one cut, which is hard to keep to if a lawn is mowed every two or three weeks." },
      ],
      questions: [
        { q: "How much does weekly mowing cost in Madison, CT?", a: PRICE },
        { q: "When does mowing season start on the Connecticut shoreline?", a: "Most lawns need their first cut in the second half of April, and the last one in late October or early November. The weather moves that by a week or two each year." },
        { q: "Should grass clippings be picked up?", a: "Usually not. Short clippings from a weekly cut drop between the blades and feed the lawn as they break down. They only need picking up when the grass was long enough to leave clumps." },
      ],
      photos: [
        { src: "/images/lawn-5.jpg", alt: "Wide lawn with sharp alternating mowing stripes in front of autumn trees in Madison, CT" },
        { src: "/images/lawn-1.jpg", alt: "Backyard lawn in Madison, CT with crossing stripes beside a paver patio" },
      ],
      next: [
        { to: "aeration", words: "Fix a thin or hard lawn with aeration and overseeding" },
        { to: "mulching", words: "Keep the beds as tidy as the grass" },
        { to: "cleanups", words: "Book a fall cleanup for when the leaves come down" },
      ],
    },
  },
  {
    key: "mulching",
    title: "Mulching & Bed Maintenance",
    body: "Fresh mulch, weeded beds, and shaped shrubs, the detail work that makes the whole property look cared for.",
    image: { src: "/images/mulch-3.jpg", alt: "Fresh mulch and rounded boxwoods sweeping along a paver walkway at a Madison, CT home" },
    focus: "50% 52%",
    page: {
      slug: "mulching",
      search: "mulching service",
      heading: "Mulching and bed maintenance",
      description: "Mulching and garden bed maintenance in Madison, CT: fresh mulch, weeding, clean edges and shaped shrubs on the Connecticut shoreline. Free quotes.",
      intro: "Beds are what people notice first from the road. Weeds come out, edges are cut, shrubs are shaped, and fresh mulch goes down.",
      covers: ["Fresh mulch", "Weeding", "Clean edges between bed and lawn", "Shaping shrubs"],
      advice: [
        { title: "When to mulch", text: "Mid-April to late May is the usual time here, once the soil has warmed and before weeds get going. A thinner top-up in fall helps protect roots over winter." },
        { title: "How deep", text: "Two to three inches is enough. More than that keeps water and air from the roots. Mulch should never be piled against a trunk, because the bark stays wet and rots." },
      ],
      questions: [
        { q: "How much does mulching cost?", a: PRICE },
        { q: "Does old mulch have to come out first?", a: "Usually not. Old mulch breaks down into the soil, so a fresh layer on top is fine as long as the total stays around three inches. If years of it have built up, some should come out." },
        { q: "How long does mulch last?", a: "Bark mulch keeps its look for about a season and breaks down over one to two years, which is why most beds are topped up every spring." },
      ],
      photos: [
        { src: "/images/flowerbed-6.jpg", alt: "Wheelbarrow beside a newly mulched flower bed with pink azaleas in bloom" },
        { src: "/images/mulch-1.jpg", alt: "Freshly mulched bed planted with ornamental grasses curving around the side of a Connecticut home" },
      ],
      next: [
        { to: "trees", words: "See when to prune trees and shrubs" },
        { to: "cleanups", words: "Start with a spring cleanup" },
        { to: "landscaping", words: "Add a new bed or a stone border" },
      ],
    },
  },
  {
    key: "cleanups",
    title: "Spring & Fall Cleanups",
    body: "Seasonal cleanups, keeping your property in top-notch condition year round.",
    image: { src: "/images/cleanup-3.jpg", alt: "Landscaper with a backpack blower moving a long row of fall leaves off a lawn in Madison, CT" },
    focus: "50% 50%",
    page: {
      slug: "spring-fall-cleanup",
      search: "leaf removal and yard cleanup",
      heading: "Spring and fall cleanups",
      description: "Fall leaf removal and spring yard cleanups in Madison, CT and nearby shoreline towns. Lawn and beds cleared, by an owner-operated crew. Free quotes.",
      intro: "Twice a year the whole property gets cleared: leaves and debris in fall, and whatever winter left behind in spring.",
      covers: ["Leaves blown off lawns and out of beds", "Leaf pickup with a bagger on the mower", "Winter debris cleared in spring", "Beds made ready for mulch"],
      advice: [
        { title: "Why leaves have to go", text: "A thick, wet layer of leaves blocks light and holds water against the grass. By spring that leaves bare patches and mold. A thin scattering that gets chopped by the mower does no harm." },
        { title: "When to book", text: "On the shoreline most leaves are down by the middle to end of November, and oaks hold on longest. Spring cleanups usually run from late March through April, before the first mow." },
      ],
      questions: [
        { q: "How much does a fall cleanup cost?", a: PRICE },
        { q: "One visit or several?", a: "Yards with a lot of oak and maple often do better with two visits, one when most leaves are down and one at the end. Smaller yards usually need one." },
        { q: "What should be done before winter?", a: "Get the leaves off the lawn, cut the grass a little shorter on the last mow, and clear leaves from beds and drains. Then line up snow removal before the first storm." },
      ],
      photos: [
        { src: "/images/bagger-1.jpg", alt: "Zero-turn mower with a leaf bagger parked on a mowed lawn during a fall cleanup in Madison, CT" },
        { src: "/images/leaf-1.jpg", alt: "View over a zero-turn mower toward a long row of fall leaves by the road in Madison, CT" },
      ],
      next: [
        { to: "snow", words: "Line up driveway plowing before the first storm" },
        { to: "aeration", words: "Early fall is also the time to aerate and overseed" },
        { to: "mulching", words: "After a spring cleanup, put down fresh mulch" },
      ],
    },
  },
  {
    key: "snow",
    title: "Snow & Ice Removal",
    body: "Driveways and walkways cleared after each storm, and salt applied to keep you safe.",
    image: { src: "/images/snow-1.jpg", alt: "Residential driveway plowed down to the pavement between snowbanks after a winter storm in Madison, CT" },
    focus: "50% 50%",
    page: {
      slug: "snow-removal",
      search: "snow removal and driveway plowing",
      heading: "Snow removal and driveway plowing",
      description: "Residential snow removal in Madison, CT: driveways plowed, walkways cleared and salt applied after each storm on the Connecticut shoreline. Free quotes.",
      intro: "When it snows, your driveway and walkways are cleared after the storm and salted, so you can get out and nobody slips on the way in.",
      covers: ["Driveways plowed", "Walkways cleared", "Salt for ice", "After each storm"],
      advice: [
        { title: "Book early", text: "Set it up in October or November if you can. The driveway can then be looked at while its edges still show." },
        { title: "Before the first storm", text: "Mark the edges of the drive, and anything low that a plow could catch, such as lights, drains and stone borders. Leave room at the end of the drive for snow to be pushed." },
      ],
      questions: [
        { q: "How much does driveway plowing cost in Madison, CT?", a: PRICE },
        { q: "Is salt safe for my lawn and driveway?", a: "A light amount is fine. Heavy salt burns grass along the edges and is hard on new concrete, so it should go where people walk and where ice forms, not everywhere." },
        { q: "Can I still get on the list during winter?", a: "Call or text and ask. It depends on where you are and how busy the winter has been." },
      ],
      photos: [
        { src: "/images/snow-2.jpg", alt: "Wide driveway cleared in front of a white Connecticut home after a snowstorm" },
      ],
      next: [
        { to: "cleanups", words: "Get the leaves up first with a fall cleanup" },
        { to: "trees", words: "Late winter is a good time to prune many trees" },
        { to: "mowing", words: "Save a spot for weekly mowing in spring" },
      ],
    },
  },
  {
    key: "aeration",
    title: "Aeration & Lawn Renovation",
    body: "Aeration, dethatching, and overseeding to fix compacted or thin lawns and get real grass growing back.",
    image: { src: "/images/aeration-1.jpg", alt: "Yellow stand-on aerator on a green lawn in front of a white colonial home in Madison, CT" },
    focus: "50% 55%",
    page: {
      slug: "aeration-overseeding",
      search: "lawn aeration and overseeding",
      heading: "Lawn aeration and overseeding",
      description: "Lawn aeration, dethatching and overseeding in Madison, CT. Bring back a thin, hard or patchy lawn on the Connecticut shoreline. Free quotes.",
      intro: "If water runs off your lawn, or it stays thin however much you feed it, the soil is probably packed hard. Aeration opens it up, and new seed fills it in.",
      covers: ["Core aeration", "Dethatching", "Overseeding", "Bringing back thin or patchy lawns"],
      advice: [
        { title: "The best time", text: "Late August through early October is best here. The soil is still warm, so seed comes up fast, and new grass has fewer weeds to compete with. Early spring is second best." },
        { title: "How to tell you need it", text: "Push a screwdriver into damp soil. If it will not go in a few inches, the ground is compacted. Puddles after rain and paths worn by feet or dogs are other signs." },
      ],
      questions: [
        { q: "How much does lawn aeration cost?", a: PRICE },
        { q: "What should I do after overseeding?", a: "Keep the top of the soil damp with light watering once or twice a day until the seed is up, usually one to three weeks. Stay off it as much as you can, and wait until the new grass is over three inches before mowing." },
        { q: "How often should a lawn be aerated?", a: "Once a year for heavy clay or a lawn with a lot of foot traffic. Every two to three years is enough for most others." },
      ],
      photos: [
        { src: "/images/lawn-3.jpg", alt: "Thick front lawn with mowing stripes running down to the road in Madison, CT" },
        { src: "/images/lawn-2.jpg", alt: "Dense green side lawn with fresh stripes under tall trees in Connecticut" },
      ],
      next: [
        { to: "mowing", words: "Keep it thick with a cut every week" },
        { to: "cleanups", words: "Get leaves off new grass in fall" },
        { to: "landscaping", words: "Bigger plans for the yard? See landscaping" },
      ],
    },
  },
  {
    key: "trees",
    title: "Tree & Shrub Care",
    body: "Pruning and trimming that keeps trees and shrubs healthy and shaped right, done at the times of year that actually help growth.",
    image: { src: "/images/flowerbed-5.jpg", alt: "Mulch bed curved around a mature oak with clipped evergreen shrubs on a Madison, CT lawn" },
    focus: "50% 50%",
    page: {
      slug: "tree-shrub-pruning",
      search: "shrub trimming and pruning",
      heading: "Tree and shrub pruning",
      description: "Shrub trimming and tree pruning in Madison, CT, done at the right time of year for each plant. Serving the Connecticut shoreline. Free quotes.",
      intro: "Trimming at the wrong time can cost you a year of flowers. Trees and shrubs are pruned when it helps them, and shaped so they look right the rest of the year.",
      covers: ["Shrub trimming", "Tree and shrub pruning", "Shaping", "Done at the right time of year for the plant"],
      advice: [
        { title: "Shrubs that flower in spring", text: "Azalea, rhododendron, lilac and forsythia set next year's buds soon after they bloom. Prune them right after the flowers fade. Cut them in fall or winter and you cut off the flowers." },
        { title: "Shrubs that flower in summer", text: "Plants that bloom on new growth, such as panicle hydrangea and rose of Sharon, are pruned in late winter or early spring. Bigleaf hydrangea, the blue and pink kind, blooms on old stems, so leave those alone." },
      ],
      questions: [
        { q: "How much does shrub trimming cost?", a: PRICE },
        { q: "When should boxwoods be trimmed?", a: "Late spring, after the first flush of growth, with a light touch-up in summer if they need it. Stop by late August, so new growth can harden before frost." },
        { q: "Can an overgrown shrub be saved?", a: "Often, yes. Many shrubs can be brought down over two or three years by taking out the oldest stems first. Some evergreens will not grow back from bare wood, so it depends on the plant." },
      ],
      photos: [
        { src: "/images/flowerbed-3.jpg", alt: "Trimmed shrubs and fresh mulch edged against a brick patio beside a Connecticut home" },
        { src: "/images/flowerbed-2.jpg", alt: "Cleared and mulched bed under branches that were lifted off the lawn" },
      ],
      next: [
        { to: "mulching", words: "Finish the beds with weeding and mulch" },
        { to: "landscaping", words: "Replace tired shrubs with new plantings" },
        { to: "cleanups", words: "Pair it with a spring cleanup" },
      ],
    },
  },
  {
    key: "landscaping",
    title: "General Landscaping",
    body: "Design and installation for new landscaping features, plus ongoing upkeep for larger properties.",
    image: { src: "/images/wall-2.jpg", alt: "Curved fieldstone retaining wall around a mulched bed with young shrubs and a stacked log pile behind it" },
    focus: "50% 60%",
    page: {
      slug: "landscaping",
      search: "landscaping company",
      heading: "Landscaping",
      description: "Landscaping in Madison, CT: new beds, plantings and stone borders, designed and installed, with upkeep for larger shoreline properties. Free quotes.",
      intro: "New beds, plantings and stone borders, designed and installed, and looked after once they are in.",
      covers: ["New beds and plantings", "Fieldstone borders", "Design and installation", "Ongoing upkeep for larger properties"],
      advice: [
        { title: "When to plant", text: "Spring, from mid-April to early June, and fall, from September to mid-October, are best on the shoreline. Roots settle in while it is cool, and there is less watering than in July." },
        { title: "Near the water", text: "Salt air and wind are hard on some plants. Bayberry, inkberry, beach plum and rugosa-type roses all cope well close to the Sound. Deer are common too, so ask what gets eaten on your street." },
      ],
      questions: [
        { q: "How much does landscaping cost?", a: PRICE },
        { q: "How do I get started?", a: "Send photos of the area and a few words about what you want. Owen can take it from there, and the quote is free." },
        { q: "Do you look after it once it is in?", a: "Yes. Mowing, mulching, pruning and cleanups can all carry on after the work is finished." },
      ],
      photos: [
        { src: "/images/wall-1.jpg", alt: "Winding fieldstone border around a wooded mulch bed with a stacked log pile in Madison, CT" },
        { src: "/images/flowerbed-1.jpg", alt: "Brick walkway curving past mulched beds of lavender and shrubs at the front of a shoreline Connecticut home" },
      ],
      next: [
        { to: "mulching", words: "See how beds are kept up" },
        { to: "trees", words: "Get the most from the plants you have" },
        { to: "aeration", words: "Repair the lawn around it" },
      ],
    },
  },
];

export const serviceByKey = (key: ServiceKey) => services.find((s) => s.key === key)!;
export const servicePath = (key: ServiceKey) => `/services/${serviceByKey(key).page.slug}`;
