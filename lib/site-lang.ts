import "server-only";
import { cookies } from "next/headers";
import { SITE_TEXTS } from "./i18n";
import { LANG_COOKIE, SITE_DEFAULT_LANG, type Lang, isLang } from "./lang";

/** The language picked on this device for the public site (English until one is picked) */
export async function siteLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(v) ? v : SITE_DEFAULT_LANG;
}

export async function siteTexts() {
  return SITE_TEXTS[await siteLang()];
}
