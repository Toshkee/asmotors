import Image from "next/image";
import Link from "next/link";
import { type Car, brandsOf, byListing, coverOf } from "@/lib/cars";
import { type SiteTexts, count } from "@/lib/i18n";

// Preferred hero car per brand for the tile photo (otherwise the brand's newest car)
const heroCar: Record<string, string> = {
  Volkswagen: "vw-tiguan-life",
  Audi: "audi-rs5-avant",
  "Mercedes-Benz": "mercedes-g63-amg",
  BMW: "bmw-740-xdrive-m-sport-pro",
  Ferrari: "ferrari-purosangue",
  "Land Rover": "range-rover-p615-sv",
  Porsche: "porsche-cayenne-gts",
  "Rolls-Royce": "rolls-royce-cullinan",
};

/** "Shop by brand": photo tiles with counts (like the Rokšped app's brand rows). */
export function BrandTiles({ cars, t }: { cars: Car[]; t: SiteTexts }) {
  const brands = brandsOf(cars);
  return (
    <section aria-labelledby="brands-title">
      <div className="flex items-end justify-between">
        <h2 id="brands-title" className="font-display text-lg lg:text-xl">
          {t.shopByBrand}
        </h2>
        <span className="text-xs text-mute">{count(brands.length, t.brandOne, t.brandMany)}</span>
      </div>
      <div className="no-scrollbar bleed mt-3 flex snap-x snap-mandatory scroll-px-(--gutter) gap-3 overflow-x-auto lg:mx-0 lg:grid lg:grid-cols-8 lg:px-0">
        {brands.map(({ make, count }) => {
          const car =
            cars.find((c) => c.slug === heroCar[make]) ??
            cars.filter((c) => c.make === make).sort(byListing)[0];
          const cover = car ? coverOf(car) : undefined;
          return (
            <Link
              key={make}
              href={`/?brand=${encodeURIComponent(make)}#cars`}
              className="group relative aspect-[3/4] w-[34%] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-panel-2 sm:w-[22%] lg:w-auto"
            >
              {cover && (
                <Image
                  src={cover.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 12vw, (min-width: 640px) 22vw, 34vw"
                  quality={60}
                  placeholder={cover.blur ? "blur" : "empty"}
                  blurDataURL={cover.blur}
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <span className="absolute top-2 right-2 grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-semibold shadow-md shadow-black/40">
                {count}
              </span>
              <span className="absolute inset-x-0 bottom-0 p-2.5 text-[13px] leading-tight font-semibold lg:p-3 lg:text-sm">
                {make}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
