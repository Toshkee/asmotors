import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NotFoundContent } from "@/components/NotFoundContent";
import { SITE_TEXTS } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

// Unknown URLs: shown outside the shop layout, so it brings the header and footer itself
export default function NotFound() {
  return (
    <Suspense fallback={<Header />}>
      <NotFoundPage />
    </Suspense>
  );
}

async function NotFoundPage() {
  const lang = await siteLang();
  const t = SITE_TEXTS[lang];
  return (
    <>
      <Header lang={lang} />
      <main className="flex-1">
        <NotFoundContent t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
