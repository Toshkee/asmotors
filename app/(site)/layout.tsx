import Script from "next/script";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { MobileBar } from "@/components/MobileBar";
import { SITE_TEXTS } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";

/**
 * The shop: customer header with contact buttons, call bar on phones, footer, car pop-up.
 * Everything is in the visitor's language (a cookie), read per request: the Suspense
 * boundaries let the language load without holding up the rest.
 */
export default function SiteLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <div className="pb-safe-bar flex flex-1 flex-col">
      <Intro />
      <Suspense fallback={<Header />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">
        <Suspense fallback={null}>{children}</Suspense>
      </main>
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
      <Suspense fallback={null}>
        <SiteMobileBar />
      </Suspense>
      <Suspense fallback={null}>{modal}</Suspense>
      {/* Visitor stats (Cloudflare Web Analytics: no cookies, no banner needed). Not on the admin. */}
      {process.env.NODE_ENV === "production" && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "c45f8f97b3444c5f98ddf6c2591ad156"}'
          strategy="afterInteractive"
        />
      )}
    </div>
  );
}

async function SiteHeader() {
  return <Header lang={await siteLang()} />;
}

async function SiteFooter() {
  return <Footer t={SITE_TEXTS[await siteLang()]} />;
}

async function SiteMobileBar() {
  return <MobileBar lang={await siteLang()} />;
}
