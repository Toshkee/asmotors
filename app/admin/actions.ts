"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type FieldErrors, deleteCar, parseCarForm, updateCar } from "@/lib/admin-cars";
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

export async function saveCar(slug: string, _prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return { error: "Check the highlighted fields.", errors: parsed.errors };
  try {
    if (!(await updateCar(slug, parsed.data))) return { error: "This car no longer exists." };
  } catch {
    return { error: "Couldn't save. Check your connection and try again." };
  }
  // Show the change everywhere (site and admin) on the next view
  revalidatePath("/", "layout");
  return { saved: Date.now() };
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
