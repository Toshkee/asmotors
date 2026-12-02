"use client";

import { useTransition } from "react";
import { setLang } from "@/app/lang-action";
import { LANGS, type Lang, htmlLang } from "@/lib/lang";

/** AL | EN: the language of the site and the admin on this device */
export function LangSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <div
      role="group"
      aria-label="Gjuha / Language"
      className={`flex h-10 items-center rounded-full border border-line bg-panel p-1 transition ${pending ? "opacity-60" : ""} ${className}`}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={htmlLang(l)}
          aria-pressed={lang === l}
          disabled={pending}
          onClick={() => {
            if (lang === l) return;
            document.documentElement.lang = htmlLang(l);
            start(() => setLang(l));
          }}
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
