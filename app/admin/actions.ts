"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  type FieldErrors,
  createCar,
  deleteCar,
  discardPhotos,
  parseCarForm,
  storePhoto,
  updateCar,
} from "@/lib/admin-cars";
import { logIn, logOut, requireAdmin } from "@/lib/auth";

// Every action except login starts with requireAdmin(): the check runs on the server for
// each request, so nothing here can be used without being logged in.

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const password = String(form.get("password") ?? "");
  if (!password) return { error: "Enter the password." };
  const result = await logIn(password);
  if ("error" in result) return { error: result.error };
  redirect("/admin");
}

export async function logout() {
  await requireAdmin();
  await logOut();
  redirect("/admin/login");
}

export type SaveState = { saved?: number; error?: string; errors?: FieldErrors };

const CHECK = "Check the highlighted fields.";

/** One message for the save bar: photos first (they're at the top), then the other fields */
const problem = (errors: FieldErrors) => {
  const others = Object.keys(errors).some((k) => k !== "photos");
  if (!errors.photos) return CHECK;
  return others ? `${errors.photos.replace(/\.$/, "")}, and check the highlighted fields.` : errors.photos;
};
const OFFLINE = "Couldn't save. Check your connection and try again.";

export async function saveCar(slug: string, _prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return { error: problem(parsed.errors), errors: parsed.errors };
  try {
    const res = await updateCar(slug, parsed.data, parsed.photos);
    if (!res.ok) return { error: res.error };
  } catch {
    return { error: OFFLINE };
  }
  // Show the change everywhere (site and admin) on the next view
  revalidatePath("/", "layout");
  return { saved: Date.now() };
}

export async function addCar(_prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return { error: problem(parsed.errors), errors: parsed.errors };
  let slug: string;
  try {
    const res = await createCar(parsed.data, parsed.photos);
    if (!res.ok) return { error: res.error };
    slug = res.slug;
  } catch {
    return { error: OFFLINE };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/cars/${slug}?added=1`);
}

export async function removeCar(slug: string): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    if (!(await deleteCar(slug))) return { error: "This car no longer exists." };
  } catch {
    return { error: "Couldn't delete. Check your connection and try again." };
  }
  revalidatePath("/", "layout");
  redirect("/admin?deleted=1");
}

/** One photo, already resized on the phone: the original and its 360/640/828px copies */
export async function uploadPhoto(form: FormData): Promise<{ key?: string; error?: string }> {
  await requireAdmin();
  try {
    const key = await storePhoto(form);
    return key ? { key } : { error: "This photo couldn't be used." };
  } catch {
    return { error: "Upload failed. Check your connection." };
  }
}

/** Photos uploaded and then removed before saving: delete them so they don't pile up */
export async function discardUploads(keys: string[]): Promise<void> {
  await requireAdmin();
  if (Array.isArray(keys)) await discardPhotos(keys.filter((k) => typeof k === "string")).catch(() => {});
}
