import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionBar } from "@/components/ActionBar";
import { CarActions, CarDetails } from "@/components/CarDetails";
import { ArrowLeft } from "@/components/icons";
import { coverOf, formatKm, titleOf } from "@/lib/cars";
import { getCar, getCars } from "@/lib/db";

// Full page for a car, used when someone opens a shared link directly.
// Tapping a car inside the app opens app/@modal/(.)cars/[slug] instead.

// Cars come from the database per request, so new cars work without a rebuild.
// The Suspense boundary sends the page frame instantly while the car loads.

export async function generateMetadata(props: PageProps<"/cars/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const car = await getCar(slug);
  if (!car) return {};
  const cover = coverOf(car);
  return {
    title: `${titleOf(car)} ${car.year}`,
    description: `${titleOf(car)} · ${car.year} · ${formatKm(car.km)} · ${car.hp} HP. Available at AS Motors, Tirana.`,
    openGraph: cover ? { type: "website", siteName: "AS Motors", images: [cover.src] } : undefined,
  };
}

export default function CarPage(props: PageProps<"/cars/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl lg:px-gutter lg:pt-6">
      <Link
        href="/"
        className="hidden items-center gap-2 text-sm text-white/70 hover:text-white lg:mb-5 lg:inline-flex"
      >
        <ArrowLeft width={16} height={16} /> All cars
      </Link>
      <Suspense fallback={<div className="aspect-[4/5] animate-pulse bg-panel-2 lg:aspect-[8/5] lg:rounded-2xl" />}>
        <CarContent params={props.params} />
      </Suspense>
    </div>
  );
}

async function CarContent({ params }: { params: PageProps<"/cars/[slug]">["params"] }) {
  const { slug } = await params;
  const all = await getCars();
  const car = all.find((c) => c.slug === slug);
  if (!car) notFound();

  return (
    <>
      <CarDetails car={car} all={all} variant="page" />
      <ActionBar>
        <div className="flex-1">
          <CarActions car={car} compact />
        </div>
      </ActionBar>
    </>
  );
}
