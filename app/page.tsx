import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { BrandTiles } from "@/components/BrandTiles";
import { Featured, type FeaturedItem } from "@/components/Featured";
import { InventoryBrowser } from "@/components/InventoryBrowser";
import { PinIcon } from "@/components/icons";
import { blurOf } from "@/lib/blur";
import { byListing, cars, coverOf, getCar } from "@/lib/cars";
import { site } from "@/lib/site";

// Showroom favourites for the top strip (single-shot photos crop well to a wide frame)
const featured: FeaturedItem[] = [
  { car: getCar("ferrari-sf90-xx-stradale")!, photoIndex: 0, position: "center 62%" },
  { car: getCar("rolls-royce-cullinan")!, photoIndex: 0, position: "center 58%" },
  { car: getCar("ferrari-purosangue")!, photoIndex: 0, position: "center 58%" },
  { car: getCar("mercedes-g63-amg")!, photoIndex: 0, position: "center 62%" },
  { car: getCar("range-rover-p615-sv")!, photoIndex: 9, position: "center 58%" },
];

/** The whole app is this one screen: cars grid; details open on top of it. */
export default function Home() {
  const items = [...cars].sort(byListing).map((car) => ({ car, blur: blurOf(coverOf(car)) }));
  const available = cars.filter((c) => !c.sold).length;

  return (
    <div className="mx-auto max-w-7xl px-gutter pb-10 lg:pb-16">
      <section className="flex items-end justify-between gap-4 pt-5 pb-4 lg:pt-10 lg:pb-6">
        <div>
          <a href={site.maps} className="inline-flex items-center gap-1.5 text-xs font-medium text-mute">
            <PinIcon width={14} height={14} className="text-brand" />
            Tirana · {site.landmark}
          </a>
          <h1 className="mt-2 font-display text-[21px] leading-snug text-balance sm:text-3xl lg:text-4xl">
            Curated selection
            <br className="sm:hidden" /> of premium cars.
          </h1>
        </div>
        <p className="hidden shrink-0 text-right text-sm text-mute sm:block">
          <span className="font-display text-lg text-white">{available}</span> cars in stock
        </p>
      </section>

      <Featured items={featured} />

      <div className="mt-8 lg:mt-12">
        <BrandTiles />
      </div>

      <div className="mt-6 lg:mt-10">
        {/* Filters read ?brand= from the URL, so they render inside Suspense.
            The fallback is the same unfiltered grid, so the first paint already shows cars. */}
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-3 pt-[127px] sm:grid-cols-3 sm:pt-[131px] lg:gap-5 lg:pt-[145px] xl:grid-cols-4">
              {items.map(({ car, blur }) => (
                <CarCard key={car.slug} car={car} blur={blur} />
              ))}
            </div>
          }
        >
          <InventoryBrowser items={items} />
        </Suspense>
      </div>
    </div>
  );
}
