import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Admin login" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-6 lg:pt-12">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">Admin</p>
      <h1 className="mt-2 font-display text-2xl">Log in</h1>
      <p className="mt-2 text-sm text-mute">Manage the cars on the AS Motors site.</p>
      <Suspense fallback={<div className="mt-6 h-[136px]" />}>
        <AlreadyIn>
          <LoginForm />
        </AlreadyIn>
      </Suspense>
    </div>
  );
}

/** Someone who is already logged in goes straight to the admin */
async function AlreadyIn({ children }: { children: React.ReactNode }) {
  if (await isAdmin()) redirect("/admin");
  return children;
}
