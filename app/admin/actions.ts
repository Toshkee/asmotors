"use server";

import { redirect } from "next/navigation";
import { logIn, logOut, requireAdmin } from "@/lib/auth";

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
