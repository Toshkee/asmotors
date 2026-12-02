"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { LANG_COOKIE, type Lang, isLang } from "@/lib/lang";

/** Remembers the language on this device (site and admin) for a year, then shows the page in it */
export async function setLang(lang: Lang) {
  if (!isLang(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  refresh();
}
