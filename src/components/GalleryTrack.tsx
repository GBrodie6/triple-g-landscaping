"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type Photo = {
  src: string;
  alt: string;
  caption: string;
  /** object-position for the crop. */
  focus?: string;
};

/**
 * Horizontal track of job photos. Native swipe and scroll snap on every
 * screen size, with previous and next buttons and a counter. The page's
 * vertical scroll is never taken over.
 */
export default function GalleryTrack({ photos }: { photos: Photo[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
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
    item.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "nearest",
      inline: "start",
    });
  }

  return (
    <div className="mt-12">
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
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 1024px) 30rem, (min-width: 640px) 46vw, 78vw"
              className="graded object-cover"
              style={{ objectPosition: photo.focus ?? "center" }}
            />
            <div className="grain absolute inset-0" aria-hidden="true" />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-night/85 to-transparent"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
              <p className="font-display text-lg leading-tight font-bold tracking-[-0.02em] text-stone-light sm:text-xl">
                {photo.caption}
              </p>
              <span className="font-display text-xs font-bold tracking-[0.14em] text-stone/70" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
          </li>
        ))}

        {/* Closing tile, so the track ends on a way to get in touch. */}
        <li className="stripes relative flex aspect-[4/5] w-[78vw] shrink-0 flex-col justify-end overflow-hidden rounded-3xl p-7 sm:w-[46vw] sm:p-10 lg:w-[30rem]">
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

      <div className="container-x mt-8 flex items-center justify-between gap-6">
        <p className="font-display text-sm font-bold tracking-[0.14em] text-moss-dark tabular-nums" aria-live="polite">
          {String(index + 1).padStart(2, "0")}
          <span className="text-moss/40"> / {String(photos.length).padStart(2, "0")}</span>
        </p>

        <div className="hidden h-px flex-1 bg-moss/20 sm:block" aria-hidden="true">
          <div
            className="h-px bg-moss-dark transition-[width] duration-500"
            style={{ width: `${((index + 1) / photos.length) * 100}%` }}
          />
        </div>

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
