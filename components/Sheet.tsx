"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./icons";
import { lockScroll } from "@/lib/scroll-lock";

/**
 * App-style overlay: slides up from the bottom on phones,
 * becomes a centred pop-up from lg up.
 */
export function Sheet({
  onClose,
  label,
  closeLabel = "Close",
  size = "md",
  children,
  footer,
}: {
  onClose: () => void;
  label: string;
  /** "Close" in the page language */
  closeLabel?: string;
  size?: "md" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const [shown, setShown] = useState(false);
  // Render into <body>: ancestors with backdrop-filter (the header) would otherwise trap position:fixed
  const onClient = useSyncExternalStore(noop, () => true, () => false);
  const closing = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const token = useRef({});

  useEffect(() => {
    const me = token.current;
    openSheets.push(me);
    // Next keeps closed pop-ups alive but hidden (for instant re-open), so reset on every show
    closing.current = false;
    if (panel.current) panel.current.style.transform = panel.current.style.transition = "";
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    const unlock = lockScroll();
    return () => {
      cancelAnimationFrame(id);
      unlock();
      openSheets.splice(openSheets.indexOf(me), 1);
    };
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    setTimeout(onClose, 220);
  };

  // Phones: swipe down to close (from the handle, or anywhere once the content is scrolled to the top)
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    let x0 = 0, y0 = 0, t0 = 0, dy = 0, decided = false, dragging = false;
    const start = (e: TouchEvent) => {
      if (window.innerWidth >= 1024 || e.touches.length > 1) return;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = e.timeStamp;
      dy = 0;
      decided = dragging = false;
    };
    const move = (e: TouchEvent) => {
      if (window.innerWidth >= 1024) return;
      const ddx = e.touches[0].clientX - x0;
      const ddy = e.touches[0].clientY - y0;
      if (!decided) {
        if (Math.abs(ddx) < 6 && Math.abs(ddy) < 6) return;
        decided = true;
        const atTop = !body.current?.contains(e.target as Node) || body.current.scrollTop <= 0;
        dragging = ddy > 0 && Math.abs(ddy) > Math.abs(ddx) && atTop;
      }
      if (!dragging) return;
      e.preventDefault();
      dy = Math.max(0, ddy);
      el.style.transition = "none";
      el.style.transform = `translateY(${dy}px)`;
    };
    const end = (e: TouchEvent) => {
      if (!dragging) return;
      dragging = false;
      const fast = dy / Math.max(1, e.timeStamp - t0) > 0.6;
      el.style.transition = "transform 200ms ease-out";
      if (dy > 120 || (fast && dy > 40)) {
        el.style.transform = "translateY(100%)";
        closeRef.current();
      } else {
        el.style.transform = "";
      }
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [onClient]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Sheets can stack (share on top of a car): Escape closes only the top one
      if (e.key === "Escape" && openSheets.at(-1) === token.current) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!onClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-8" role="dialog" aria-modal aria-label={label}>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={close}
        className={`absolute inset-0 touch-none bg-black/70 backdrop-blur-sm transition-opacity duration-200 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panel}
        className={`relative flex max-h-[calc(100svh-0.75rem)] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-panel shadow-2xl transition duration-200 ease-out lg:max-h-[min(860px,calc(100svh-4rem))] lg:rounded-3xl ${
          size === "xl" ? "lg:max-w-6xl" : "lg:max-w-lg"
        } ${shown ? "translate-y-0 opacity-100 lg:scale-100" : "translate-y-full opacity-100 lg:translate-y-0 lg:scale-95 lg:opacity-0"}`}
      >
        {/* grab handle (phones) */}
        <div className="flex justify-center pt-2.5 lg:hidden">
          <span className="h-1 w-10 rounded-full bg-white/20" />
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={closeLabel}
          className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-black/60 backdrop-blur transition hover:bg-black/80"
        >
          <CloseIcon />
        </button>
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && (
          <div className="border-t border-line bg-panel px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:px-5 lg:pb-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

const noop = () => () => {};

/** Open sheets, oldest first */
const openSheets: object[] = [];
