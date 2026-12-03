import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionBar } from "@/components/ActionBar";
import { CarActions, CarDetails } from "@/components/CarDetails";
import { ArrowLeft } from "@/components/icons";
import { coverOf, titleOf } from "@/lib/cars";
import { getCar, getCars } from "@/lib/db";
import { SITE_TEXTS } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import { carDescription, carJsonLd, jsonLdHtml } from "@/lib/seo";
import { siteLang } from "@/lib/site-lang";

// Full page for a car, used when someone opens a shared link directly.
// Tapping a car inside the app opens app/@modal/(.)cars/[slug] instead.

// Cars come from the database per request, so new cars work without a rebuild.
// The Suspense boundary sends the page frame instantly while the car loads.
// Titles and share previews stay in English: link previews are fetched without the
// visitor's language.

export async function generateMetadata(props: PageProps<"/cars/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const car = await getCar(slug);
  if (!car) return {};
  const cover = coverOf(car);
  const title = `${titleOf(car)} ${car.year}`;
  return {
    title,
    description: carDescription(car),
    alternates: { canonical: `/cars/${car.slug}` },
    openGraph: cover
      ? { type: "website", siteName: "AS Motors", url: `/cars/${car.slug}`, images: [{ url: cover.src, alt: title }] }
      : undefined,
  };
}

export default async function CarPage(props: PageProps<"/cars/[slug]">) {
  const lang = await siteLang();
  return (
    <div className="mx-auto max-w-7xl lg:px-gutter lg:pt-6">
      <Link
        href="/"
        className="hidden items-center gap-2 text-sm text-white/70 hover:text-white lg:mb-5 lg:inline-flex"
      >
        <ArrowLeft width={16} height={16} /> {SITE_TEXTS[lang].backAll}
      </Link>
      <Suspense fallback={<div className="aspect-[4/5] animate-pulse bg-panel-2 lg:aspect-[8/5] lg:rounded-2xl" />}>
        <CarContent params={props.params} lang={lang} />
      </Suspense>
    </div>
  );
}

async function CarContent({ params, lang }: { params: PageProps<"/cars/[slug]">["params"]; lang: Lang }) {
  const { slug } = await params;
  const all = await getCars();
  const car = all.find((c) => c.slug === slug);
  if (!car) notFound();

  return (
    <>
      {/* What Google reads about this car: specs, photos, price, status */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(carJsonLd(car))} />
      <CarDetails car={car} all={all} variant="page" lang={lang} />
      <ActionBar>
        <div className="flex-1">
          <CarActions car={car} t={SITE_TEXTS[lang]} compact />
        </div>
      </ActionBar>
    </>
  );
}
