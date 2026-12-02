import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LangSwitch } from "@/components/LangSwitch";
import { Logo } from "@/components/Logo";
import { adminLang } from "@/lib/admin-lang";
import { TEXTS } from "@/lib/admin-i18n";

// The admin is for AS Motors only: keep it out of search engines.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Admin bar: no customer buttons (WhatsApp, call), just the logo, the language and a way back to the site */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-gutter lg:h-16">
          <Link href="/admin" aria-label="AS Motors admin" className="flex min-w-0 items-center gap-2.5">
            <Logo className="text-[15px] lg:text-[18px]" />
            <span className="hidden rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-mute uppercase min-[400px]:inline">
              Admin
            </span>
          </Link>
          {/* Reads the language cookie, so it streams in (same size placeholder meanwhile) */}
          <Suspense fallback={<div className="h-10 w-[180px]" />}>
            <Nav />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-gutter pt-6 pb-12 lg:pt-10">{children}</main>
    </>
  );
}

async function Nav() {
  const lang = await adminLang();
  return (
    <div className="flex shrink-0 items-center gap-2">
      <LangSwitch lang={lang} />
      <Link href="/" className="flex h-10 items-center rounded-full border border-line bg-panel px-3.5 text-sm whitespace-nowrap transition hover:border-white/25">
        {TEXTS[lang].viewSite}
      </Link>
    </div>
  );
}
