"use server";

import { refresh, revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  type CarFields,
  type FieldErrors,
  createCar,
  deleteCar,
  discardPhotos,
  parseCarForm,
  storePhoto,
  updateCar,
} from "@/lib/admin-cars";
import { LANG_COOKIE, LANGS, type Lang, type Texts, fmt, problemText } from "@/lib/admin-i18n";
import { adminTexts } from "@/lib/admin-lang";
import { logIn, logOut, requireAdmin } from "@/lib/auth";

// Every action except login and the language switch starts with requireAdmin(): the check
// runs on the server for each request, so nothing here can be used without being logged in.

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const t = await adminTexts();
  const password = String(form.get("password") ?? "");
  if (!password) return { error: t.enterPassword };
  const res = await logIn(password);
  if ("error" in res) {
    if (res.error === "wrong") return { error: res.left === 1 ? t.wrongPasswordOne : fmt(t.wrongPassword, { n: res.left }) };
    return { error: { unavailable: t.loginUnavailable, tooMany: t.tooManyTries, wrongWait: t.wrongPasswordWait }[res.error] };
  }
  redirect("/admin");
}

export async function logout() {
  await requireAdmin();
  await logOut();
  redirect("/admin/login");
}

/** AL / EN switch in the admin header: remembered on this device for a year */
export async function setLang(lang: Lang) {
  if (!LANGS.includes(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  refresh();
}

export type SaveState = {
  saved?: number;
  error?: string;
  errors?: Partial<Record<keyof CarFields | "photos", string>>;
};

/** The form's problems in the admin language, plus one line for the save bar */
function problems(t: Texts, errors: FieldErrors): SaveState {
  const texts = Object.fromEntries(Object.entries(errors).map(([k, p]) => [k, problemText(t, p!)]));
  const others = Object.keys(errors).some((k) => k !== "photos");
  const error = !errors.photos
    ? t.checkFields
    : errors.photos.c === "noPhotos" && others
      ? t.noPhotosAndCheck
      : texts.photos;
  return { error, errors: texts };
}

export async function saveCar(slug: string, _prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const t = await adminTexts();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return problems(t, parsed.errors);
  try {
    const res = await updateCar(slug, parsed.data, parsed.photos);
    if (!res.ok) return { error: t[res.error] };
  } catch {
    return { error: t.saveFailed };
  }
  // Show the change everywhere (site and admin) on the next view
  revalidatePath("/", "layout");
  return { saved: Date.now() };
}

export async function addCar(_prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const t = await adminTexts();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return problems(t, parsed.errors);
  let slug: string;
  try {
    const res = await createCar(parsed.data, parsed.photos);
    if (!res.ok) return { error: t[res.error] };
    slug = res.slug;
  } catch {
    return { error: t.saveFailed };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/cars/${slug}?added=1`);
}

export async function removeCar(slug: string): Promise<{ error?: string }> {
  await requireAdmin();
  const t = await adminTexts();
  try {
    if (!(await deleteCar(slug))) return { error: t.gone };
  } catch {
    return { error: t.deleteFailed };
  }
  revalidatePath("/", "layout");
  redirect("/admin?deleted=1");
}

/** One photo, already resized on the phone: the original and its 360/640/828px copies */
export async function uploadPhoto(form: FormData): Promise<{ key?: string; error?: string }> {
  await requireAdmin();
  const t = await adminTexts();
  try {
    const key = await storePhoto(form);
    return key ? { key } : { error: t.photoUnusable };
  } catch {
    return { error: t.uploadFailed };
  }
}

/** Photos uploaded and then removed before saving: delete them so they don't pile up */
export async function discardUploads(keys: string[]): Promise<void> {
  await requireAdmin();
  if (Array.isArray(keys)) await discardPhotos(keys.filter((k) => typeof k === "string")).catch(() => {});
}
