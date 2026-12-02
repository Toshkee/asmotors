import Link from "next/link";
import type { SiteTexts } from "@/lib/i18n";

/** "This car isn't here anymore" message, used by both 404 pages */
export function NotFoundContent({ t }: { t: SiteTexts }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-4xl text-brand">404</p>
      <h1 className="mt-4 font-display text-xl">{t.notFoundTitle}</h1>
      <p className="mt-2 text-mute">{t.notFoundBody}</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-medium">
        {t.notFoundButton}
      </Link>
    </div>
  );
}
