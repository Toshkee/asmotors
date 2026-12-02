// Languages of the site and the admin. One choice per device (a cookie), shared by both.

export const LANGS = ["al", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "as_lang";

/** The public site's language until a visitor picks one */
export const SITE_DEFAULT_LANG: Lang = "en";

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** The code for <html lang>: Albanian is "sq" (the button says AL) */
export const htmlLang = (lang: Lang) => (lang === "al" ? "sq" : "en");

/** Fills {name} placeholders: fmt("{n} left", { n: 3 }) */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
