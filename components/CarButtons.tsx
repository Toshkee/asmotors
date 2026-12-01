"use client";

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
