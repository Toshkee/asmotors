"use client";

import { useState } from "react";
import { toggleSaved, useSaved } from "@/lib/saved";

export function HeartIcon({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M12 20.5s-7.5-4.6-9.3-9.6C1.5 7.4 3.7 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.5 0 5.7 3.4 4.5 6.9-1.8 5-9.3 9.6-9.3 9.6z" />
    </svg>
  );
}

/** Heart toggle; saved cars are kept on the device. */
export function SaveButton({ slug, label, className = "" }: { slug: string; label: string; className?: string }) {
  const saved = useSaved().includes(slug);
  return (
    <button
      type="button"
      onClick={() => toggleSaved(slug)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      className={`grid size-10 place-items-center rounded-full backdrop-blur transition active:scale-90 ${
        saved ? "bg-brand text-white" : "bg-black/55 text-white hover:bg-black/75"
      } ${className}`}
    >
      <HeartIcon filled={saved} size={18} />
    </button>
  );
}

/** Native share sheet on phones (WhatsApp, Viber, ...), copy link elsewhere. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={share}
      className="flex h-10 items-center gap-2 rounded-full border border-line bg-panel-2 px-4 text-sm transition hover:border-white/25 active:scale-95"
    >
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </svg>
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
