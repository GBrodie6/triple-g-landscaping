"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import PhotoViewer, { type PhotoViewerHandle } from "./PhotoViewer";

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  /** object-position for the crop. */
  focus?: string;
};

/**
 * Horizontal track of job photos. Native swipe, with previous and next
 * buttons and a counter. The row also slides sideways on its own as the
 * page scrolls down past it. The page's vertical
 * scroll is never taken over or pinned.
 */
export default function GalleryTrack({ photos }: { photos: Photo[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const viewer = useRef<PhotoViewerHandle>(null);
  const [index, setIndex] = useState(0);
  // Mirrors index synchronously, so quick repeat clicks don't read a stale
  // value while a smooth scroll is still running.
  const indexRef = useRef(0);
  // While a button-driven scroll is running, scroll events would report the
  // in-between position, so they are ignored until it settles.
  const lockUntil = useRef(0);

  const update = useCallback((force = false) => {
    const track = trackRef.current;
    if (!track) return;
    if (!force && performance.now() < lockUntil.current) return;
    const start =
      track.getBoundingClientRect().left +
      parseFloat(getComputedStyle(track).paddingLeft);
    let nearest = 0;
    let best = Infinity;
    Array.from(track.children).forEach((item, i) => {
      const d = Math.abs(item.getBoundingClientRect().left - start);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    const value = Math.min(nearest, photos.length - 1);
    indexRef.current = value;
    setIndex(value);
  }, [photos.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => update();
    const onEnd = () => {
      lockUntil.current = 0;
      update(true);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onEnd);
    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onEnd);
    };
  }, [update]);

  // Each photo drifts a little inside its tile as the track scrolls
  // sideways, for a touch of depth. Tablets and up only, and off under
  // reduced motion. It only reads the track's own scroll, so the buttons,
  // counter, and scroll lock above are untouched.
  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          track
            .querySelectorAll<HTMLElement>("[data-parallax]")
            .forEach((layer) => {
              gsap.fromTo(
                layer,
                { xPercent: -4 },
                {
                  xPercent: 4,
                  ease: "none",
                  scrollTrigger: {
                    trigger: layer.parentElement,
                    scroller: track,
                    horizontal: true,
                    start: "left right",
                    end: "right left",
                    scrub: true,
                  },
                },
              );
            });
        },
      );
      // Every screen size: as the section passes through the viewport,
      // page scroll nudges the row sideways, so the photos travel left on
      // their own. It adds to wherever the row already is, so the buttons
      // and swiping still work, and it stands aside while a button scroll
      // runs. Snap is off while this runs, since it would pull every small
      // step back to a tile edge. Under reduced motion the row stays put
      // and keeps its snap.
      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const section = track.closest("section") ?? track;
          track.setAttribute("data-drift", "");
          const proxy = { p: 0 };
          let last = 0;
          gsap.to(proxy, {
            p: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
            onUpdate: () => {
              const delta = proxy.p - last;
              last = proxy.p;
              if (performance.now() < lockUntil.current) return;
              const range = (track.scrollWidth - track.clientWidth) * 0.5;
              track.scrollLeft += delta * range;
            },
          });
          return () => track.removeAttribute("data-drift");
        },
      );
      return () => mm.revert();
    },
    { scope: trackRef },
  );

  function go(direction: 1 | -1, at: number) {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(
      0,
      Math.min(photos.length - 1, indexRef.current + direction),
    );
    indexRef.current = next;
    setIndex(next);
    // The click event timestamp shares performance.now()'s clock.
    lockUntil.current = at + 900;
    const item = track.children[next] as HTMLElement | undefined;
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Scroll the row only. scrollIntoView can also nudge the page up or
    // down, which the scroll-linked drift would then turn into extra
    // sideways travel, leaving the row between photos.
    const left =
      track.scrollLeft +
      item.getBoundingClientRect().left -
      track.getBoundingClientRect().left -
      parseFloat(getComputedStyle(track).paddingLeft);
    track.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="mt-12">
      <PhotoViewer photos={photos} ref={viewer} />
      <ul
        ref={trackRef}
        className="snap-track flex gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:scroll-px-8 md:px-8 lg:gap-6 lg:scroll-px-[max(2rem,calc((100vw-78rem)/2+2rem))] lg:px-[max(2rem,calc((100vw-78rem)/2+2rem))]"
        aria-label="Job photos"
        tabIndex={0}
      >
        {photos.map((photo, i) => (
          <li
            key={photo.src}
            className="zoom-frame relative aspect-[4/5] w-[78vw] shrink-0 overflow-hidden rounded-3xl bg-moss-dark sm:w-[46vw] lg:w-[30rem]"
          >
            {/* Wider than the tile on tablets and up, so the parallax
                drift never shows an edge. */}
            <div
              data-parallax=""
              className="absolute inset-0 md:inset-y-0 md:-inset-x-[6%]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 34rem, (min-width: 640px) 52vw, 78vw"
                className="graded object-cover"
                style={{ objectPosition: photo.focus ?? "center" }}
              />
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-night/85 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
              <p className="font-display text-lg leading-tight font-bold tracking-[-0.02em] text-stone-light sm:text-xl">
                {photo.caption}
              </p>
            </div>
            <button
              type="button"
              data-photo=""
              onClick={(event) => viewer.current?.open(i, event.currentTarget)}
              aria-label={`Open photo: ${photo.caption}`}
              className="absolute inset-0 cursor-zoom-in rounded-3xl"
            />
          </li>
        ))}

        {/* Closing tile, so the track ends on a way to get in touch. */}
        <li className="relative flex aspect-[4/5] bg-moss w-[78vw] shrink-0 flex-col justify-end overflow-hidden rounded-3xl p-7 sm:w-[46vw] sm:p-10 lg:w-[30rem]">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>
            Your yard next
          </p>
          <p className="mt-4 font-display text-3xl leading-tight font-extrabold tracking-[-0.03em] text-stone-light sm:text-4xl">
            Want your lawn on this page?
          </p>
          <a
            href="#contact"
            className="btn-stripe mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-sage-light px-6 py-3 font-display text-sm font-bold tracking-[-0.01em] text-night transition-colors hover:bg-sage"
          >
            Get a free quote
          </a>
        </li>
      </ul>

      <div className="container-x mt-8 flex justify-end">
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={(event) => go(dir, event.timeStamp)}
              disabled={dir === -1 ? index === 0 : index >= photos.length - 1}
              aria-label={dir === -1 ? "Previous photo" : "Next photo"}
              className="grid size-12 place-items-center rounded-full border-2 border-moss-dark/80 text-moss-dark transition-colors hover:bg-moss-dark hover:text-stone-light disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-moss-dark"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {dir === -1 ? (
                  <>
                    <path d="M19 12H6" />
                    <path d="M11.5 6l-6 6 6 6" />
                  </>
                ) : (
                  <>
                    <path d="M5 12h13" />
                    <path d="M12.5 6l6 6-6 6" />
                  </>
                )}
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
