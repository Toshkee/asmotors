import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandTiles } from "@/components/BrandTiles";
import { Featured } from "@/components/Featured";
import { InventoryBrowser } from "@/components/InventoryBrowser";
import { PinIcon } from "@/components/icons";
import { byListing } from "@/lib/cars";
import { getCars } from "@/lib/db";
import { SITE_TEXTS, type SiteTexts } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { dealerJsonLd, homeDescription, jsonLdHtml } from "@/lib/seo";
import { site } from "@/lib/site";
import { siteLang } from "@/lib/site-lang";

// The description names the brands in stock now, so it never goes out of date
export async function generateMetadata(): Promise<Metadata> {
  const description = homeDescription(await getCars());
  return {
    description,
    alternates: { canonical: "/" },
    openGraph: { url: "/", description },
  };
}

/**
 * The whole app is this one screen: cars grid; details open on top of it.
 * The heading comes first; the cars come from the database per request and stream
 * in right behind it, with a same-size skeleton meanwhile.
 */
export default async function Home() {
  const lang = await siteLang();
  const t = SITE_TEXTS[lang];
  return (
    <div className="mx-auto max-w-7xl px-gutter pb-10 lg:pb-16">
      {/* What Google reads about the showroom: address, phone, Instagram */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(dealerJsonLd())} />
      <section className="flex items-end justify-between gap-4 pt-5 pb-4 lg:pt-10 lg:pb-6">
        <div>
          <a href={site.maps} className="inline-flex items-center gap-1.5 text-xs font-medium text-mute">
            <PinIcon width={14} height={14} className="text-brand" />
            Tirana · {t.landmark}
          </a>
          <h1 className="mt-2 font-display text-[21px] leading-snug text-balance sm:text-3xl lg:text-4xl">
            {t.headline1}
            <br className="sm:hidden" /> {t.headline2}
          </h1>
        </div>
        <Suspense fallback={null}>
          <StockCount t={t} />
        </Suspense>
      </section>

      <Suspense fallback={<HomeSkeleton />}>
        <HomeCars lang={lang} />
      </Suspense>
    </div>
  );
}

async function StockCount({ t }: { t: SiteTexts }) {
  // Cars on their way aren't in stock yet
  const available = (await getCars()).filter((c) => !c.sold && !c.coming).length;
  return (
    <p className="hidden shrink-0 text-right text-sm text-mute sm:block">
      <span className="font-display text-lg text-white">{available}</span>{" "}
      {available === 1 ? t.inStockOne : t.inStockMany}
    </p>
  );
}

async function HomeCars({ lang }: { lang: Lang }) {
  const cars = (await getCars()).sort(byListing);
  const t = SITE_TEXTS[lang];
  return (
    <>
      <Featured cars={cars} t={t} />
      <div className="mt-8 lg:mt-12">
        <BrandTiles cars={cars} t={t} />
      </div>
      <div className="mt-6 lg:mt-10">
        <InventoryBrowser items={cars.map((car) => ({ car }))} lang={lang} />
      </div>
    </>
  );
}

/** Same shapes and sizes as the real content, so nothing jumps when cars arrive */
function HomeSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="bleed flex gap-3 overflow-hidden lg:gap-5">
        <div className="aspect-[16/11] w-[86%] shrink-0 rounded-3xl bg-panel-2 sm:w-[60%] lg:aspect-[16/8] lg:w-[calc(50%-10px)]" />
        <div className="aspect-[16/11] w-[86%] shrink-0 rounded-3xl bg-panel-2 sm:w-[60%] lg:aspect-[16/8] lg:w-[calc(50%-10px)]" />
      </div>
      <div className="mt-8 h-6 w-40 rounded bg-panel-2 lg:mt-12" />
      <div className="bleed mt-3 flex gap-3 overflow-hidden lg:mx-0 lg:grid lg:grid-cols-8 lg:px-0">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[3/4] w-[34%] shrink-0 rounded-2xl bg-panel-2 sm:w-[22%] lg:w-auto" />
        ))}
      </div>
      <div className="mt-6 h-11 rounded-full bg-panel-2 lg:mt-10" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-6 lg:gap-5 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] rounded-2xl bg-panel-2 lg:rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
