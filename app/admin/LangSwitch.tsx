"use client";

import { useTransition } from "react";
import { setLang } from "./actions";
import { LANGS, type Lang } from "@/lib/admin-i18n";

/** AL | EN: switches every admin text on this device (the public site stays as it is) */
export function LangSwitch({ lang }: { lang: Lang }) {
  const [pending, start] = useTransition();
  return (
    <div
      role="group"
      aria-label="Gjuha / Language"
      className={`flex h-10 items-center rounded-full border border-line bg-panel p-1 transition ${pending ? "opacity-60" : ""}`}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          disabled={pending}
          onClick={() => lang !== l && start(() => setLang(l))}
          className={`h-8 rounded-full px-2.5 text-xs font-semibold tracking-wider uppercase transition ${
            lang === l ? "bg-white text-ink" : "text-mute hover:text-white"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
