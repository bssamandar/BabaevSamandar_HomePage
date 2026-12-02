"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PhotoView } from "./types";

interface Labels {
  open: string;
  close: string;
  previous: string;
  next: string;
  of: string;
  gallery: string;
}

/** Responsive photo grid with an accessible full-size lightbox (keyboard, focus trap, swipe). */
export function PhotoGallery({ photos, labels }: { photos: PhotoView[]; labels: Labels }) {
  const [index, setIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const lastIndex = useRef(0);

  const close = useCallback(() => {
    setIndex(null);
    requestAnimationFrame(() => triggerRefs.current[lastIndex.current]?.focus());
  }, []);
  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i == null ? i : (i + dir + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (index == null) return;
    lastIndex.current = index;
  }, [index]);

  const open = index != null;
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const nodes = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!nodes?.length) return;
        const first = nodes[0]!;
        const last = nodes[nodes.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close, go]);

  const current = index != null ? photos[index] : undefined;

  return (
    <>
      <ul
        aria-label={labels.gallery}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {photos.map((p, i) => (
          <li key={p.src}>
            <figure>
              <button
                ref={(el) => {
                  triggerRefs.current[i] = el;
                }}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${labels.open.replace("{n}", String(i + 1))}: ${p.alt}`}
                className="group border-line bg-accent-bg relative block aspect-[4/3] w-full overflow-hidden rounded border"
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 48vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </button>
              {p.caption ? (
                <figcaption className="text-muted mt-1 text-xs">{p.caption}</figcaption>
              ) : null}
            </figure>
          </li>
        ))}
      </ul>

      {current ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-50 flex flex-col bg-black/90 text-white"
          onClick={(e) => e.target === e.currentTarget && close()}
          onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            if (start != null && end != null && Math.abs(end - start) > 50)
              go(end < start ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span aria-live="polite">
              {labels.of
                .replace("{i}", String((index ?? 0) + 1))
                .replace("{n}", String(photos.length))}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="rounded p-2 hover:bg-white/10"
            >
              <X size={24} aria-hidden />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size original in the lightbox */}
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-full max-w-full object-contain select-none"
              draggable={false}
            />
            {photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={labels.previous}
                  className="absolute left-1 rounded-full bg-black/40 p-2 hover:bg-white/20 sm:left-4"
                >
                  <ChevronLeft size={28} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={labels.next}
                  className="absolute right-1 rounded-full bg-black/40 p-2 hover:bg-white/20 sm:right-4"
                >
                  <ChevronRight size={28} aria-hidden />
                </button>
              </>
            ) : null}
          </div>
          <p className="min-h-12 px-4 py-3 text-center text-sm text-white/85">{current.caption}</p>
        </div>
      ) : null}
    </>
  );
}
