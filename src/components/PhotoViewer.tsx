"use client";

import Image from "next/image";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { flushSync } from "react-dom";
import type { Photo } from "./GalleryTrack";

export type PhotoViewerHandle = { open: (index: number, tile: HTMLElement) => void };
type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void>; ready: Promise<void> } };

/** Runs a change inside a view transition where the browser has them. */
function morph(change: () => void, after?: () => void) {
  const doc = document as VTDocument;
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    after?.();
    return;
  }
  const t = doc.startViewTransition(change);
  t.ready.catch(() => {});
  t.finished.catch(() => {}).finally(() => after?.());
}

/**
 * Full-size job photo. The tile that was pressed grows into it and shrinks
 * back on close. Arrow keys, swipe and the buttons move between photos;
 * Escape, the button or a press on the backdrop closes it.
 */
export default function PhotoViewer({ photos, ref }: { photos: Photo[]; ref: Ref<PhotoViewerHandle> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tile = useRef<HTMLElement | null>(null);
  const swipe = useRef(0);
  const [index, setIndex] = useState<number | null>(null);

  useImperativeHandle(ref, () => ({
    open(i, from) {
      tile.current = from;
      from.style.viewTransitionName = "job-photo";
      morph(() => {
        from.style.viewTransitionName = "";
        flushSync(() => setIndex(i));
        dialog.current?.showModal();
      });
    },
  }), []);

  const close = useCallback(() => {
    const back = tile.current;
    morph(() => {
      dialog.current?.close();
      flushSync(() => setIndex(null));
      if (back) back.style.viewTransitionName = "job-photo";
    }, () => {
      if (back) back.style.viewTransitionName = "";
      back?.focus({ preventScroll: true });
    });
  }, []);

  const step = useCallback((by: 1 | -1) => {
    setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (index === null) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, step]);

  const photo = index === null ? null : photos[index];
  const round = "grid size-12 place-items-center rounded-full border-2 border-stone-light/40 text-stone-light transition-colors hover:border-stone-light hover:bg-stone-light/10";

  return (
    <dialog
      ref={dialog}
      data-surface="dark"
      aria-label="Job photo"
      className="photo-viewer"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onPointerDown={(e) => {
        swipe.current = e.clientX;
      }}
      onPointerUp={(e) => {
        const d = e.clientX - swipe.current;
        if (Math.abs(d) > 60) step(d < 0 ? 1 : -1);
      }}
    >
      {photo ? (
        <figure className="photo-viewer-body">
          <div className="photo-viewer-frame">
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 768px) 70vh, 92vw"
              draggable={false}
              className="graded photo-viewer-img object-cover"
              style={{ objectPosition: photo.focus ?? "center" }}
            />
          </div>
          <figcaption className="flex items-center justify-between gap-4 pt-4">
            <span className="font-display text-base leading-tight font-bold tracking-[-0.02em] text-stone-light sm:text-lg">
              {photo.caption}
            </span>
            <span className="flex shrink-0 gap-2">
              <button type="button" className={round} onClick={() => step(-1)} aria-label="Previous photo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H6M11.5 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className={round} onClick={() => step(1)} aria-label="Next photo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6" /></svg>
              </button>
              <button type="button" className={round} onClick={close} aria-label="Close photo">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </span>
          </figcaption>
        </figure>
      ) : null}
    </dialog>
  );
}
