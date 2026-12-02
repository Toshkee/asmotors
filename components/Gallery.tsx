"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, CloseIcon, ExpandIcon } from "./icons";
import { SITE_TEXTS, type SiteTexts, fmt } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { lockScroll } from "@/lib/scroll-lock";

type Photo = { src: string; blur?: string };

/**
 * Swipe gallery built on native CSS scroll-snap: no carousel library,
 * smooth on phones, only the first photo loads eagerly.
 */
export function Gallery({
  photos,
  alt,
  lang,
  twoUp = true,
}: {
  photos: Photo[];
  alt: string;
  lang: Lang;
  /** Desktop: show two photos side by side (full page) or one (inside the pop-up) */
  twoUp?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const t = SITE_TEXTS[lang];
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const controls = useRef<HTMLDivElement>(null);
  const [controlsShown, setControlsShown] = useState(true);

  // Track which slide is in view
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Fade the counter out as it scrolls up into the top bar area, where the pop-up's
  // close button (and the page header) sit, so the two never overlap.
  useEffect(() => {
    const el = controls.current;
    if (!el) return;
    // Capture catches scrolling of any container (the pop-up scrolls itself, not the window)
    const check = () => setControlsShown(el.getBoundingClientRect().top > 88);
    window.addEventListener("scroll", check, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", check, { capture: true });
  }, []);

  useEffect(() => {
    if (!full) return;
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    if (el && slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain lg:gap-2 lg:rounded-2xl"
      >
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            data-i={i}
            onClick={() => setFull(true)}
            className={`relative aspect-[4/5] w-full shrink-0 snap-start overflow-hidden bg-panel-2 lg:rounded-2xl ${twoUp ? "lg:w-[calc(50%-4px)]" : ""}`}
            aria-label={fmt(t.openPhoto, { i: i + 1, n: photos.length })}
          >
            {/* The whole photo is shown (landscape ones aren't cropped); the space around it
                is filled with a blurred, darkened copy. Also stands in while the photo loads. */}
            {p.blur && (
              <span
                aria-hidden
                className="absolute inset-0 scale-125 bg-cover bg-center blur-2xl brightness-50"
                style={{ backgroundImage: `url(${p.blur})` }}
              />
            )}
            <Image
              src={p.src}
              alt={fmt(t.photoAlt, { alt, i: i + 1 })}
              fill
              sizes={twoUp ? "(min-width: 1024px) 30vw, 100vw" : "(min-width: 1024px) 34vw, 100vw"}
              quality={75}
              preload={i === 0}
              loading={i < 2 ? "eager" : "lazy"}
              className="object-contain"
            />
          </button>
        ))}
      </div>

      {/* Counter + expand (phones) */}
      <div
        ref={controls}
        className={`pointer-events-none absolute right-3 bottom-3 flex items-center gap-2 transition-opacity duration-200 lg:hidden ${
          controlsShown ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium tabular-nums backdrop-blur">
          {index + 1} / {photos.length}
        </span>
        <span className="grid size-8 place-items-center rounded-full bg-black/65 backdrop-blur">
          <ExpandIcon width={15} height={15} />
        </span>
      </div>

      {/* Desktop controls */}
      <div className="hidden lg:block">
        <NavButton side="left" label={t.prevPhoto} disabled={index === 0} onClick={() => go(Math.max(0, index - 1))} />
        <NavButton
          side="right"
          label={t.nextPhoto}
          disabled={index >= photos.length - (twoUp ? 2 : 1)}
          onClick={() => go(Math.min(photos.length - 1, index + 1))}
        />
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => go(i)}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === index ? "border-brand" : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={fmt(t.showPhoto, { i: i + 1 })}
            >
              <Image src={p.src} alt="" fill sizes="64px" quality={60} className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Portal: the pop-up panel is transformed, which would box a fixed element inside it */}
      {full &&
        createPortal(
          <Lightbox photos={photos} alt={alt} t={t} start={index} onClose={() => setFull(false)} />,
          document.body,
        )}
    </div>
  );
}

function NavButton({
  side,
  label,
  disabled,
  onClick,
}: {
  side: "left" | "right";
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`absolute top-[calc(50%-2.5rem)] grid size-11 place-items-center rounded-full bg-black/60 backdrop-blur transition hover:bg-black/80 disabled:opacity-0 ${
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      {side === "left" ? <ArrowLeft /> : <ArrowRight />}
    </button>
  );
}

function Lightbox({
  photos,
  alt,
  t,
  start,
  onClose,
}: {
  photos: Photo[];
  alt: string;
  t: SiteTexts;
  start: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = el.clientWidth * start;
  }, [start]);

  return (
    <div className="fixed inset-0 z-[60] bg-black" role="dialog" aria-modal aria-label={fmt(t.photosOf, { alt })}>
      <div ref={ref} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto">
        {photos.map((p, i) => (
          <div key={p.src} className="relative h-full w-full shrink-0 snap-center">
            <Image
              src={p.src}
              alt={fmt(t.photoAlt, { alt, i: i + 1 })}
              fill
              sizes="100vw"
              quality={75}
              className="object-contain"
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 grid size-11 place-items-center rounded-full bg-white/10 backdrop-blur"
        aria-label={t.closePhotos}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
