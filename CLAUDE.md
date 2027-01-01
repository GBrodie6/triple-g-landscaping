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

- **No backend.** The quote form (`QuoteForm.tsx`) writes the message and opens
  the visitor's own texts or email to Owen with it filled in. Nothing is sent
  until they press send there. Don't add an API route or a form service unless
  asked.
- **Service pages** are at `/services/[slug]`, all from `src/lib/services.ts`.
  Add a service there and its page, links and sitemap entry follow. A link such
  as `/?service=snow#quote` opens the form with that service picked.
- **One address.** `next.config.ts` sends www to the plain domain.
  `public/8ca7051f08979571ef53fc5bd8e58b44.txt` is the IndexNow key that lets
  us tell Bing about new pages. Keep it.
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
- **The opening follows the season by itself** (`Hero.tsx`). Summer is
  `MowHero.tsx`: a 3D time lapse (`src/components/mow/scene.ts`, `mower.ts`)
  where a rider on a zero-turn cuts the edge first, then stripes up and back,
  pivoting on ground that is already cut. Spring, fall and winter are
  `SeasonHero.tsx`: Owen's own yard with planting, leaves, or snow and plowing.
  Visitors never pick the season or weather. Scroll drives it, nothing pops in,
  and the rider has no beard. three.js loads lazily, and the page shows a still
  picture until it is ready, with reduced motion, or without 3D.
- **Photos carry the rest.** Everything below the hero is Owen's own photos and
  plain type. No giant faded wordmarks, marquees, film grain, stripe bands, or
  01/02 numbering.
- **Motion.** GSAP + ScrollTrigger for photo reveals, the gallery drift and
  tile parallax, set up once in `src/lib/gsap.ts` and always through `useGSAP`
  with `gsap.matchMedia()`. Sections do not fade in on scroll. Reveals play
  through on a timer once triggered (`PhotoReveal.tsx`), because a scrubbed one
  that stops half open looked broken on phones. Mouse wheel and
  trackpad scrolling is smoothed by Lenis in `motion/smooth.ts`, which moves the
  real page scroll so sticky photos still work; phones are left alone. Animate
  transform, opacity and clip-path only. Everything is off under
  `prefers-reduced-motion`.
- **Glass bar on phones** (`glass-nav.css`). Never put `filter`, `opacity`,
  `mask` or a `view-transition-name` on the bar or anything around it, and
  never resize the blurred plate: Safari drops the blur. The bubble moves by
  transform only, and can be dragged onto any tab or the round call button.
- **404, robots and sitemap** live in `src/app`.
- **Accessibility.** Semantic sections, a skip link, and a visible `:focus-visible`
  outline. Don't remove focus styles.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
