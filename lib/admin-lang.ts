import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LANG, LANG_COOKIE, LANGS, type Lang, TEXTS } from "./admin-i18n";

/** The admin language picked on this device (DEFAULT_LANG until one is chosen) */
export async function adminLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return LANGS.includes(v as Lang) ? (v as Lang) : DEFAULT_LANG;
}

export async function adminTexts() {
  return TEXTS[await adminLang()];
}
