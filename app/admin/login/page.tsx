import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { adminTexts } from "@/lib/admin-lang";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Admin login" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-6 lg:pt-12">
      <Suspense fallback={<div className="h-[220px]" />}>
        <Login />
      </Suspense>
    </div>
  );
}

async function Login() {
  // Someone who is already logged in goes straight to the admin
  if (await isAdmin()) redirect("/admin");
  const t = await adminTexts();
  return (
    <>
      <h1 className="font-display text-2xl">{t.logIn}</h1>
      <p className="mt-2 text-sm text-mute">{t.loginIntro}</p>
      <LoginForm t={t} />
    </>
  );
}
