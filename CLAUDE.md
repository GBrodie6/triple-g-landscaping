# Triple G Landscaping: project conventions

Marketing site for Triple G Landscaping, a residential lawn care and landscaping
company in Madison, CT run by Owen. Next.js App Router, TypeScript, Tailwind v4.

## Standing convention: run this every session, without being asked

At the end of any session where files changed, do all four steps in order:

1. `npm run build`, confirming the production build passes with no errors.
2. Commit the work with a clear message.
3. `git push` to GitHub (`GBrodie6/triple-g-landscaping`, branch `main`).
4. `vercel --prod` to deploy to Vercel production.

Do not wait to be asked for any of these. If the build fails, fix it before
committing rather than pushing broken code.

## Copy rules

- **Never use an em dash (U+2014) anywhere in this repo.** Use a comma, a colon,
  a pipe, or split the sentence in two. This covers every user-facing string
  (headings, body copy, captions, button labels, form labels and placeholders,
  alt text, page metadata, `aria-label`s, and the quote-request email body) and
  also code comments, this file, and the README, so that a repo-wide search for
  the character returns nothing. Verbatim customer reviews would be the one
  exception, since those are quoted exactly as written, but none currently
  contain one.
- En dashes stay where they belong: the ranges in `site.hours`.
- **Headlines and section titles are plain and literal.** Say what the section
  is. No wordplay, no clever double meanings, no lines that only land on the
  second read. When a plain version and a clever version are both on the table,
  use the plain one. "What customers say." beats "Neighbors who kept us on.";
  "Recent work around Madison and the shoreline." beats "Every photo is a real
  yard."

## Things to know

- **No backend.** The quote form composes a `mailto:` link to
  owenmcconville18@gmail.com. Don't add an API route or a form service
  unless asked.
- **Never hardcode the deployment URL.** `siteUrl` in `src/lib/site.ts` reads
  `NEXT_PUBLIC_SITE_URL`, then falls back to Vercel's
  `VERCEL_PROJECT_PRODUCTION_URL`. A custom domain will be attached later and
  must not require a code change.
- **Business facts live in `src/lib/site.ts`.** Phone, email, hours, service
  area, and the review count are all there, so change them in one place.
- **Photos are real customer properties.** Everything in `public/images` was
  shot on actual jobs. Don't replace them with stock imagery, and keep alt text
  specific ("freshly mowed lawn in Madison, CT", never "landscaping photo").
- **Image sources are portrait** except `lawn-1.jpg`. Frames use `fill` +
  `object-cover` with a tuned `objectPosition`; check crops after layout
  changes. Originals live in `public/images/originals` (gitignored) and
  `scripts/optimize-images.mjs` regenerates the web copies, the favicon, and
  the OG image.
- **Reviews are real Google reviews.** Attribution is first name plus last
  initial only. Don't invent testimonials or change the rating.
- **Season system.** `src/lib/season.ts` picks spring, summer, fall, or
  winter from the date in Connecticut. It sets the `--accent` colour and which
  services lead the list, with a "Booking now" tag on them. The page revalidates
  hourly (`revalidate` in `page.tsx`) so this stays current.
- **Keep decoration out.** No giant faded wordmarks, marquees, film grain,
  stripe bands, or 01/02 numbering. Owen and Griffin read those as template
  filler. Real photos and plain type carry the design. Two exceptions are
  allowed because they tie straight to the services: the grass divider under
  the hero (`GrassDivider.tsx`, a real striped lawn photo that pans
  sideways with scroll) and a
  seasonal ambient layer on the hero (snow in winter, a few leaves in fall).
  The ambient layer was tried and cut for now: over the summer hero photo the
  snow read as specks and drifted behind the nav. If it comes back it stays
  off text, pauses off screen, and goes if it looks gimmicky. Drawn or vector
  stand-ins for real things (grass blades, mower icons) looked like clip-art
  and were replaced, so use photography for anything literal. Scrubbed
  before/after splits and clip wipes that stop half open (a bright half next
  to a dark half, a sliver of photo) looked broken on phones: reveals play
  through on a timer once triggered (`PhotoReveal.tsx`).
- **Motion is restrained.** Subtle reveals on scroll, staggered in the gallery
  and reviews, hover lift on cards, native CSS scroll-driven animation for
  the reliability ticks (`.tick-draw`). GSAP + ScrollTrigger handle the rest:
  the grass pan, hero parallax, photo reveals, the gallery drift (every screen
  size) and tile parallax (tablet and up).
  GSAP is set up once in `src/lib/gsap.ts` and imported only by client
  components, always through `useGSAP` with `gsap.matchMedia()` so it reverts
  on unmount. No Lenis or smooth-scroll libraries: they break the sticky
  services and reliability photos. Animate transform and opacity (clip-path
  for wipes) only. Everything is disabled under `prefers-reduced-motion`, so
  keep it that way.
- **Accessibility.** Semantic sections, a skip link, and a visible `:focus-visible`
  outline. Don't remove focus styles.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
